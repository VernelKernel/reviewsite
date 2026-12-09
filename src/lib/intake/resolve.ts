import type { WorkType } from "@/generated/prisma/client";
import type { Completion, PlaytimeBucket } from "../catalog/evaluation-fields";
import { parseIgdbHits } from "../catalog/igdb-parse";
import { fetchIgdbSearch, IgdbLookupError, IgdbMissing } from "../catalog/igdb";
import { parseSteamTitleHits } from "../catalog/parse";
import { SteamLookupError, fetchSteamSearch } from "../catalog/steam-title";
import { prisma } from "../db/client";
import { parseTvdbHits } from "../catalog/tvdb-parse";
import { fetchTvdbSearch, TvdbLookupError, TvdbMissing } from "../catalog/tvdb";
import { attachIntakeToWork, ensureSteamWork, markIntake, SteamNotAGame } from "./attach";
import { ensureIgdbWork } from "./game";
import { ensureTvdbWork } from "./movie";
import { chooseCandidate, type ChoiceCandidate } from "./choose";
import { decideMatch, type TitleCandidate } from "./match";
import { normalizeTitle, trigramSimilarity } from "./normalize";
import { exactTitleIds, onPlatform, steamCoversPlatform } from "./platform-match";

type Resolvable = {
  id: string;
  rawTitle: string;
  normalizedTitle: string;
  rawPlatform: string | null;
  rawGenre: string | null;
  enjoyment: "POSITIVE" | "MIXED" | "NEGATIVE";
  execution: "POSITIVE" | "MIXED" | "NEGATIVE";
  completion: Completion;
  playtime: PlaytimeBucket;
  ownership: "OWNED" | "GIFTED" | "SUBSCRIPTION" | "BORROWED" | "REVIEW_COPY" | "FREE" | "DEMO" | "OTHER" | null;
  reviewBody: string | null;
  reviewSections: unknown;
  judgments: unknown;
  workType: WorkType;
  user: { profile: { id: string } | null };
};

export async function resolvePendingIntakes() {
  const removed = await prisma.intake.deleteMany({
    where: { userId: null, expiresAt: { lt: new Date() } },
  });
  if (removed.count > 0) console.info(`Removed ${removed.count} expired anonymous intakes.`);

  const rows = await prisma.intake.findMany({
    where: {
      draft: false,
      user: { emailVerified: { not: null } },
      OR: [
        { workType: "GAME", matchStatus: { in: ["PENDING", "UNMATCHED"] } },
        { workType: { not: "GAME" }, matchStatus: { in: ["PENDING", "AMBIGUOUS"] } },
      ],
    },
    select: { id: true, workType: true },
  });
  for (const row of rows) {
    try {
      await resolveIntake(row.id, { refresh: row.workType === "GAME" });
    } catch (error) {
      console.error(`Intake ${row.id} was left pending: ${error instanceof Error ? error.message : "resolve failed"}`);
    }
  }
}

export async function resolveIntake(intakeId: string, options?: { refresh?: boolean }): Promise<void> {
  const intake = await prisma.intake.findUnique({
    where: { id: intakeId },
    include: { user: { include: { profile: true } } },
  });
  if (!intake?.user?.emailVerified || !intake.user.profile || !intake.userId || intake.draft) return;
  if (!intake.enjoyment || !intake.execution) return;
  if (intake.matchStatus === "MATCHED" || intake.matchStatus === "FAILED") return;
  if (intake.matchStatus === "UNMATCHED" && intake.workType !== "GAME") return;

  const resolvable: Resolvable = {
    ...intake,
    enjoyment: intake.enjoyment,
    execution: intake.execution,
    user: { profile: intake.user.profile },
  };
  if (intake.workType === "GAME") {
    await resolveGame(resolvable, options?.refresh ?? false);
    return;
  }
  let local: TitleCandidate[] = [];
  try {
    local = await findLocalCandidates(intake.workType, intake.normalizedTitle);
  } catch (error) {
    console.error(`Title search failed: ${error instanceof Error ? error.message : "query failed"}`);
    await markIntake(intake.id, "PENDING", "Title matching will retry.");
    return;
  }

  const decision = decideMatch(intake.normalizedTitle, local);
  if (decision.kind === "match") {
    await safeAttach(resolvable, decision.id);
    return;
  }
  if (decision.kind === "ambiguous") {
    const works = await prisma.work.findMany({
      where: { id: { in: decision.ids } },
      select: { id: true, title: true },
    });
    const titles = new Map(works.map((work) => [work.id, work.title]));
    await chooseAndAttach(
      resolvable,
      decision.ids.map((id) => ({ key: `work:${id}`, label: titles.get(id) ?? id })),
    );
    return;
  }

  if (intake.workType === "MOVIE") {
    await resolveTvdb(resolvable);
    return;
  }
  await markIntake(intake.id, "UNMATCHED", "No catalog title matched.");
}

async function chooseAndAttach(intake: Resolvable, candidates: ChoiceCandidate[]) {
  const choice = await chooseCandidate({
    rawTitle: intake.rawTitle,
    normalizedTitle: intake.normalizedTitle,
    platform: intake.rawPlatform,
    genre: intake.rawGenre,
    candidates,
  });
  if (choice.status === "skipped") {
    await markIntake(intake.id, "AMBIGUOUS", "A few titles are close. Matching will retry.");
    return;
  }
  if (choice.status !== "chosen") {
    await markIntake(intake.id, "UNMATCHED", "None of the close titles was the same work.");
    return;
  }
  if (choice.key.startsWith("work:")) {
    await safeAttach(intake, choice.key.slice("work:".length));
    return;
  }
  if (choice.key.startsWith("igdb:")) {
    const igdbId = Number(choice.key.slice("igdb:".length));
    if (!Number.isInteger(igdbId)) {
      await markIntake(intake.id, "UNMATCHED", "None of the close titles was the same work.");
      return;
    }
    await attachIgdb(intake, igdbId);
    return;
  }
  if (choice.key.startsWith("steam:")) {
    const appId = Number(choice.key.slice("steam:".length));
    if (!Number.isInteger(appId)) {
      await markIntake(intake.id, "UNMATCHED", "None of the close titles was the same work.");
      return;
    }
    await attachSteam(intake, appId);
    return;
  }
  if (choice.key.startsWith("tvdb:")) {
    const tvdbId = Number(choice.key.slice("tvdb:".length));
    if (!Number.isInteger(tvdbId)) {
      await markIntake(intake.id, "UNMATCHED", "None of the close titles was the same work.");
      return;
    }
    await attachTvdb(intake, tvdbId);
    return;
  }
  await markIntake(intake.id, "UNMATCHED", "None of the close titles was the same work.");
}

async function resolveGame(intake: Resolvable, refresh: boolean) {
  const platformSlug = await playedPlatformSlug(intake.rawPlatform);
  if (!platformSlug) {
    await markIntake(intake.id, "UNMATCHED", "Choose a platform before this game can be matched.");
    return;
  }

  const local = await exactLocalGames(intake.normalizedTitle, platformSlug);
  if (local.length === 1) {
    await safeAttach(intake, local[0]);
    return;
  }
  if (local.length > 1) {
    await markIntake(intake.id, "AMBIGUOUS", "More than one library game has that title on this platform.");
    return;
  }

  let igdbFailed = false;
  try {
    const hits = onPlatform(platformSlug, await igdbHits(intake.normalizedTitle, intake.rawTitle, refresh));
    const exact = exactTitleIds(
      intake.normalizedTitle,
      hits.map((hit) => ({ id: String(hit.igdbId), title: hit.title })),
    );
    if (exact.length === 1) {
      await attachIgdb(intake, Number(exact[0]));
      return;
    }
    if (exact.length > 1) {
      await markIntake(intake.id, "AMBIGUOUS", "More than one game has that title on this platform.");
      return;
    }
  } catch (error) {
    igdbFailed = true;
    console.error(`IGDB lookup failed: ${error instanceof Error ? error.message : "request failed"}`);
  }

  if (steamCoversPlatform(platformSlug)) {
    try {
      const hits = await steamHits(intake.normalizedTitle, intake.rawTitle, refresh);
      const exact = exactTitleIds(
        intake.normalizedTitle,
        hits.map((hit) => ({ id: String(hit.appId), title: hit.title })),
      );
      if (exact.length === 1) {
        await attachSteam(intake, Number(exact[0]));
        return;
      }
      if (exact.length > 1) {
        await markIntake(intake.id, "AMBIGUOUS", "More than one Steam game has that title.");
        return;
      }
    } catch (error) {
      console.error(`Steam lookup failed: ${error instanceof Error ? error.message : "request failed"}`);
      await markIntake(intake.id, "PENDING", igdbFailed ? "IGDB lookup will retry." : "Steam lookup will retry.");
      return;
    }
  }

  if (igdbFailed) {
    await markIntake(intake.id, "PENDING", "IGDB lookup will retry.");
    return;
  }
  await markIntake(intake.id, "UNMATCHED", "No exact title on this platform yet. Lookup will retry.");
}

async function playedPlatformSlug(raw: string | null): Promise<string | null> {
  const name = raw?.trim();
  if (!name) return null;
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const platform = await prisma.platform.findFirst({
    where: { OR: [{ name: { equals: name, mode: "insensitive" } }, { slug }] },
    select: { slug: true },
  });
  return platform?.slug ?? null;
}

async function exactLocalGames(normalized: string, platformSlug: string): Promise<string[]> {
  const candidates = await findLocalCandidates("GAME", normalized);
  const exact = exactTitleIds(
    normalized,
    candidates.map((candidate) => ({ id: candidate.id, title: candidate.title })),
  );
  if (exact.length === 0) return [];
  const rows = await prisma.work.findMany({
    where: { id: { in: exact }, platforms: { some: { platform: { slug: platformSlug } } } },
    select: { id: true },
  });
  const onThisPlatform = new Set(rows.map((row) => row.id));
  return exact.filter((id) => onThisPlatform.has(id));
}

async function attachIgdb(intake: Resolvable, igdbId: number) {
  try {
    const workId = await ensureIgdbWork(igdbId);
    await safeAttach(intake, workId);
  } catch (error) {
    if (error instanceof IgdbMissing) {
      await markIntake(intake.id, "UNMATCHED", "IGDB did not return a game for that title.");
      return;
    }
    console.error(`IGDB game was not saved: ${error instanceof Error ? error.message : "request failed"}`);
    await markIntake(intake.id, "PENDING", "IGDB lookup will retry.");
  }
}

async function resolveTvdb(intake: Resolvable) {
  let hits: { tvdbId: number; title: string; year: string | null }[];
  try {
    hits = await tvdbHits(intake.normalizedTitle, intake.rawTitle);
  } catch (error) {
    console.error(`TheTVDB lookup failed: ${error instanceof Error ? error.message : "request failed"}`);
    await markIntake(intake.id, "PENDING", "TheTVDB lookup will retry.");
    return;
  }

  const decision = decideMatch(
    intake.normalizedTitle,
    hits.map((hit) => ({
      id: String(hit.tvdbId),
      title: hit.title,
      score: trigramSimilarity(intake.normalizedTitle, normalizeTitle(hit.title)),
    })),
  );
  if (decision.kind === "match") {
    await attachTvdb(intake, Number(decision.id));
    return;
  }
  if (decision.kind === "ambiguous") {
    const labels = new Map(hits.map((hit) => [String(hit.tvdbId), hit.year ? `${hit.title} (${hit.year})` : hit.title]));
    await chooseAndAttach(
      intake,
      decision.ids.map((id) => ({ key: `tvdb:${id}`, label: labels.get(id) ?? id })),
    );
    return;
  }
  await markIntake(intake.id, "UNMATCHED", "No catalog title matched.");
}

async function attachTvdb(intake: Resolvable, tvdbId: number) {
  try {
    const workId = await ensureTvdbWork(tvdbId);
    await safeAttach(intake, workId);
  } catch (error) {
    if (error instanceof TvdbMissing) {
      await markIntake(intake.id, "UNMATCHED", "TheTVDB did not return a movie for that title.");
      return;
    }
    console.error(`TheTVDB movie was not saved: ${error instanceof Error ? error.message : "request failed"}`);
    await markIntake(intake.id, "PENDING", "TheTVDB lookup will retry.");
  }
}

async function attachSteam(intake: Resolvable, appId: number) {
  try {
    const workId = await ensureSteamWork(appId);
    await safeAttach(intake, workId);
  } catch (error) {
    if (error instanceof SteamNotAGame) {
      await markIntake(intake.id, "UNMATCHED", "Steam did not return a game for that title.");
      return;
    }
    console.error(`Steam work was not saved: ${error instanceof Error ? error.message : "request failed"}`);
    await markIntake(intake.id, "PENDING", "Steam lookup will retry.");
  }
}

async function safeAttach(intake: Resolvable, workId: string) {
  const reviewerId = intake.user.profile?.id;
  if (!reviewerId) return;
  try {
    await attachIntakeToWork(intake, workId, reviewerId);
    if (intake.workType === "GAME") {
      await prisma.work.updateMany({
        where: { id: workId, status: { in: ["UNLISTED", "DRAFT"] } },
        data: { status: "PUBLISHED" },
      });
    }
  } catch (error) {
    console.error(`Attach will retry: ${error instanceof Error ? error.message : "write failed"}`);
    await markIntake(intake.id, "PENDING", "Saving the review onto the work will retry.");
  }
}

async function findLocalCandidates(workType: WorkType, normalized: string): Promise<TitleCandidate[]> {
  const rows = await prisma.$queryRaw<Array<{ id: string; title: string; score: number }>>`
    SELECT id, title, score FROM (
      SELECT w.id, w.title, similarity(lower(w.title), ${normalized}) AS score
      FROM "Work" w
      WHERE w."workType"::text = ${workType}
        AND w.status::text <> 'ARCHIVED'
        AND similarity(lower(w.title), ${normalized}) > 0.24
      UNION ALL
      SELECT w.id, t.title, similarity(lower(t.title), ${normalized}) AS score
      FROM "WorkTitle" t
      JOIN "Work" w ON w.id = t."workId"
      WHERE w."workType"::text = ${workType}
        AND w.status::text <> 'ARCHIVED'
        AND similarity(lower(t.title), ${normalized}) > 0.24
    ) candidates
    ORDER BY score DESC
    LIMIT 12
  `;
  return rows.map((row) => ({ id: row.id, title: row.title, score: Number(row.score) }));
}

const IGDB_CACHE_VERSION = 1;

async function igdbHits(normalized: string, rawTitle: string, refresh: boolean) {
  if (refresh) await prisma.igdbLookupCache.deleteMany({ where: { normalizedTitle: normalized } });
  const cached = await prisma.igdbLookupCache.findUnique({ where: { normalizedTitle: normalized } });
  const cachedPayload = cached ? readVersionedPayload(cached.payload, IGDB_CACHE_VERSION) : null;
  if (cachedPayload) return parseIgdbHits(cachedPayload).slice(0, 8);
  try {
    const payload = await fetchIgdbSearch(rawTitle);
    const stored = { version: IGDB_CACHE_VERSION, payload };
    await prisma.igdbLookupCache.upsert({
      where: { normalizedTitle: normalized },
      update: { payload: stored, fetchedAt: new Date() },
      create: { normalizedTitle: normalized, payload: stored, fetchedAt: new Date() },
    });
    return parseIgdbHits(payload).slice(0, 8);
  } catch (error) {
    if (error instanceof IgdbLookupError) throw error;
    throw new IgdbLookupError(error instanceof Error ? error.message : "IGDB request failed");
  }
}

const STEAM_CACHE_VERSION = 2;

async function steamHits(normalized: string, rawTitle: string, refresh: boolean) {
  if (refresh) await prisma.steamLookupCache.deleteMany({ where: { normalizedTitle: normalized } });
  const cached = await prisma.steamLookupCache.findUnique({ where: { normalizedTitle: normalized } });
  const cachedPayload = cached ? readVersionedPayload(cached.payload, STEAM_CACHE_VERSION) : null;
  // A finished lookup is kept. Later reviews of the same missing title do not call Steam again.
  if (cachedPayload) return parseSteamTitleHits(cachedPayload).slice(0, 8);
  try {
    const payload = await fetchSteamSearch(rawTitle);
    const stored = { version: STEAM_CACHE_VERSION, payload };
    await prisma.steamLookupCache.upsert({
      where: { normalizedTitle: normalized },
      update: { payload: stored, fetchedAt: new Date() },
      create: { normalizedTitle: normalized, payload: stored, fetchedAt: new Date() },
    });
    return parseSteamTitleHits(payload).slice(0, 8);
  } catch (error) {
    if (error instanceof SteamLookupError) throw error;
    throw new SteamLookupError(error instanceof Error ? error.message : "Steam request failed");
  }
}

const TVDB_CACHE_VERSION = 1;

async function tvdbHits(normalized: string, rawTitle: string) {
  const cached = await prisma.tvdbLookupCache.findUnique({ where: { normalizedTitle: normalized } });
  const cachedPayload = cached ? readVersionedPayload(cached.payload, TVDB_CACHE_VERSION) : null;
  if (cachedPayload) return parseTvdbHits(cachedPayload).slice(0, 8);
  try {
    const payload = await fetchTvdbSearch(rawTitle);
    if (payload === null) throw new TvdbLookupError("TheTVDB search did not return results.");
    const stored = { version: TVDB_CACHE_VERSION, payload };
    await prisma.tvdbLookupCache.upsert({
      where: { normalizedTitle: normalized },
      update: { payload: stored, fetchedAt: new Date() },
      create: { normalizedTitle: normalized, payload: stored, fetchedAt: new Date() },
    });
    return parseTvdbHits(payload).slice(0, 8);
  } catch (error) {
    if (error instanceof TvdbLookupError) throw error;
    throw new TvdbLookupError(error instanceof Error ? error.message : "TheTVDB request failed");
  }
}

function readVersionedPayload(payload: unknown, version: number): unknown | null {
  const record = payload !== null && typeof payload === "object" ? (payload as { version?: unknown; payload?: unknown }) : null;
  if (!record || record.version !== version) return null;
  return record.payload ?? null;
}
