import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient, type IngestSource, type WorkType } from "../../src/generated/prisma/client";
import { fetchIgdbCatalogPage, fetchIgdbPlatformIds, IgdbLookupError } from "../../src/lib/catalog/igdb";
import { igdbPopularBody, igdbWalkBody, type IgdbGame } from "../../src/lib/catalog/igdb-parse";
import {
  INGEST_PAGE_SIZE,
  advanceIngestCursor,
  advanceMoviePage,
  isIngestPlatform,
  splitQuota,
  type IngestCursorState,
  type IngestPlatform,
} from "../../src/lib/catalog/ingest";
import { mapSteamLabels } from "../../src/lib/catalog/genres";
import { slugify } from "../../src/lib/catalog/parse";
import { catalogIsDryRun } from "../../src/lib/catalog/run-mode";
import { fetchTvdbMoviePage, TvdbLookupError } from "../../src/lib/catalog/tvdb";

const dryRun = catalogIsDryRun(process.argv, process.env);
const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

const usage = [
  "Usage: npm run catalog:ingest -- --type game --platform switch [--platform pc] [--take 100]",
  "       npm run catalog:ingest -- --type movie --year 2024 [--take 100]",
].join("\n");

function flagValues(name: string): string[] {
  const found: string[] = [];
  for (let index = 0; index < process.argv.length; index += 1) {
    if (process.argv[index] !== name) continue;
    const value = process.argv[index + 1];
    if (!value || value.startsWith("--")) throw new Error(`${name} needs a value.\n${usage}`);
    found.push(value);
  }
  return found;
}

function flagValue(name: string): string | null {
  const found = flagValues(name);
  if (found.length > 1) throw new Error(`${name} can only be set once.\n${usage}`);
  return found[0] ?? null;
}

function takeOf(raw: string | null): number {
  if (raw === null) return 100;
  const take = Number(raw);
  if (!Number.isInteger(take) || take < 1 || take > 1000) throw new Error("Take must be a whole number from 1 to 1000.");
  return take;
}

async function loadCursor(source: IngestSource, workType: WorkType, slice: string): Promise<IngestCursorState> {
  const row = await prisma.ingestCursor.findUnique({
    where: { source_workType_slice: { source, workType, slice } },
  });
  if (!row) return { phase: "POPULAR", position: 0 };
  return { phase: row.phase, position: row.position };
}

async function saveCursor(source: IngestSource, workType: WorkType, slice: string, cursor: IngestCursorState) {
  if (dryRun) return;
  await prisma.ingestCursor.upsert({
    where: { source_workType_slice: { source, workType, slice } },
    update: { phase: cursor.phase, position: cursor.position },
    create: { source, workType, slice, phase: cursor.phase, position: cursor.position },
  });
}

async function knownGameIds(games: IgdbGame[]): Promise<Set<number>> {
  const known = new Set<number>();
  for (const game of games) if (!game.coverUrl) known.add(game.igdbId);
  if (games.length === 0) return known;
  const steamIds = games.flatMap((game) => (game.steamAppId ? [game.steamAppId] : []));
  const rows = await prisma.work.findMany({
    where: {
      workType: "GAME",
      OR: [
        { igdbId: { in: games.map((game) => game.igdbId) } },
        ...(steamIds.length > 0 ? [{ steamAppId: { in: steamIds } }] : []),
      ],
    },
    select: { igdbId: true, steamAppId: true },
  });
  const igdbBySteam = new Map(games.flatMap((game) => (game.steamAppId ? [[game.steamAppId, game.igdbId] as const] : [])));
  for (const row of rows) {
    if (row.igdbId) known.add(row.igdbId);
    if (row.steamAppId) {
      const igdbId = igdbBySteam.get(row.steamAppId);
      if (igdbId) known.add(igdbId);
    }
  }
  return known;
}

async function linkPlatform(workId: string, platformId: string, title: string, platform: string): Promise<"linked" | "skipped"> {
  const existing = await prisma.workPlatform.findUnique({
    where: { workId_platformId: { workId, platformId } },
    select: { workId: true },
  });
  if (existing) return "skipped";
  console.log(`${dryRun ? "Would link" : "Linked"} ${platform} on ${title}.`);
  if (!dryRun) await prisma.workPlatform.create({ data: { workId, platformId } });
  return "linked";
}

async function saveGame(game: IgdbGame, slicePlatform: string): Promise<"created" | "linked" | "skipped"> {
  const existing = await prisma.work.findFirst({
    where: {
      workType: "GAME",
      OR: [{ igdbId: game.igdbId }, ...(game.steamAppId ? [{ steamAppId: game.steamAppId }] : [])],
    },
    select: { id: true, igdbId: true },
  });
  const platform = await prisma.platform.findUnique({ where: { slug: slicePlatform }, select: { id: true } });
  if (!platform) throw new Error(`${slicePlatform} is not in the platform table.`);

  if (existing) {
    if (!dryRun && existing.igdbId === null) {
      await prisma.work.update({ where: { id: existing.id }, data: { igdbId: game.igdbId } });
    }
    return linkPlatform(existing.id, platform.id, game.title, slicePlatform);
  }
  if (!game.coverUrl) {
    console.log(`${game.title}: no cover, left out.`);
    return "skipped";
  }

  const labels = mapSteamLabels(game.genres);
  const genreSlugs = [labels.primary, ...labels.secondary].filter((slug): slug is string => Boolean(slug));
  const genres = genreSlugs.length > 0 ? await prisma.genre.findMany({ where: { slug: { in: genreSlugs } } }) : [];
  const platformSlugs = [...new Set([...game.platformSlugs, slicePlatform])];
  const platforms = await prisma.platform.findMany({ where: { slug: { in: platformSlugs } } });
  const region = await prisma.region.findUnique({ where: { code: "WORLDWIDE" }, select: { id: true } });
  const base = slugify(game.title);
  const collision = await prisma.work.findFirst({ where: { workType: "GAME", slug: base }, select: { id: true } });
  const slug = collision ? `${base.slice(0, 60)}-${game.igdbId}` : base;
  console.log(`${dryRun ? "Would add" : "Added"} ${game.title} (${slicePlatform}).`);
  if (dryRun) return "created";

  try {
    await prisma.work.create({
      data: {
        igdbId: game.igdbId,
        steamAppId: game.steamAppId,
        slug,
        title: game.title,
        workType: "GAME",
        status: "PUBLISHED",
        synopsis: game.summary ? game.summary.slice(0, 4000) : null,
        genres: {
          create: genres.map((genre) => ({
            genreId: genre.id,
            isPrimary: genre.slug === labels.primary,
          })),
        },
        platforms: platforms.length > 0 ? { create: platforms.map((item) => ({ platformId: item.id })) } : undefined,
        releases: game.releasedOn
          ? {
              create: [
                {
                  regionId: region?.id,
                  releasedOn: new Date(`${game.releasedOn}T00:00:00.000Z`),
                  status: "RELEASED",
                },
              ],
            }
          : undefined,
        media: {
          create: [
            {
              kind: "POSTER",
              src: game.coverUrl,
              alt: `Cover art for ${game.title}`,
              isPrimary: true,
              sortOrder: 0,
            },
          ],
        },
        alternateTitles: game.alternativeTitles.length
          ? { create: game.alternativeTitles.map((title) => ({ title })) }
          : undefined,
      },
    });
    return "created";
  } catch (error) {
    const raced = await prisma.work.findFirst({
      where: {
        workType: "GAME",
        OR: [{ igdbId: game.igdbId }, ...(game.steamAppId ? [{ steamAppId: game.steamAppId }] : [])],
      },
      select: { id: true },
    });
    if (!raced) throw error;
    return linkPlatform(raced.id, platform.id, game.title, slicePlatform);
  }
}

async function ingestGameSlice(platform: IngestPlatform, platformIds: number[], take: number) {
  let created = 0;
  let linked = 0;
  let skipped = 0;
  let cursor = await loadCursor("IGDB", "GAME", platform);
  while (created < take) {
    const before = cursor;
    let games: IgdbGame[] = [];
    try {
      const body =
        cursor.phase === "POPULAR"
          ? igdbPopularBody(platformIds, cursor.position, INGEST_PAGE_SIZE)
          : igdbWalkBody(platformIds, cursor.position, INGEST_PAGE_SIZE);
      games = await fetchIgdbCatalogPage(body);
    } catch (error) {
      if (cursor.phase === "POPULAR" && cursor.position > 0 && error instanceof IgdbLookupError) {
        console.error(`Popularity listings for ${platform} stopped (${error.message}). Continuing by id.`);
        cursor = { phase: "WALK", position: 0 };
        await saveCursor("IGDB", "GAME", platform, cursor);
        continue;
      }
      throw error;
    }
    const known = await knownGameIds(games);
    const step = advanceIngestCursor({
      cursor,
      ids: games.map((game) => game.igdbId),
      known,
      created,
      take,
      pageSize: INGEST_PAGE_SIZE,
    });
    for (const game of games.slice(0, step.processed)) {
      const outcome = await saveGame(game, platform);
      if (outcome === "linked") linked += 1;
      if (outcome === "skipped") skipped += 1;
    }
    created = step.created;
    cursor = step.cursor;
    await saveCursor("IGDB", "GAME", platform, cursor);
    if (step.exhausted || created >= take) break;
    if (step.processed === 0 && cursor.phase === before.phase && cursor.position === before.position) break;
  }
  console.log(
    `${platform}: ${created} new, ${linked} linked, ${skipped} already stored. Next ${cursor.phase} at ${cursor.position}.`,
  );
}

async function ingestGames(platforms: IngestPlatform[], take: number) {
  for (const share of splitQuota(take, platforms)) {
    if (share.take === 0) continue;
    const platformIds = await fetchIgdbPlatformIds(share.slice);
    if (platformIds.length === 0) throw new Error(`IGDB has no platform ids for ${share.slice}.`);
    await ingestGameSlice(share.slice, platformIds, share.take);
  }
}

async function ingestMovies(year: number, take: number) {
  const slice = String(year);
  let cursor = await loadCursor("TVDB", "MOVIE", slice);
  if (cursor.phase === "WALK") {
    console.log(`${year} has no further movies.`);
    return;
  }
  let created = 0;
  let skipped = 0;
  let page = cursor.position;
  const ensureTvdbWork = dryRun ? null : (await import("../../src/lib/intake/movie")).ensureTvdbWork;
  while (created < take) {
    const rows = await fetchTvdbMoviePage(year, page);
    const stored =
      rows.length === 0
        ? []
        : await prisma.work.findMany({
            where: { tvdbId: { in: rows.map((row) => row.tvdbId) } },
            select: { tvdbId: true },
          });
    const known = new Set(stored.flatMap((row) => (row.tvdbId ? [row.tvdbId] : [])));
    const step = advanceMoviePage({ page, ids: rows.map((row) => row.tvdbId), known, created, take });
    for (const row of rows.slice(0, step.processed)) {
      if (known.has(row.tvdbId)) {
        skipped += 1;
        continue;
      }
      console.log(`${dryRun ? "Would add" : "Added"} ${row.title} (${year}).`);
      if (ensureTvdbWork) await ensureTvdbWork(row.tvdbId, "PUBLISHED");
    }
    created = step.created;
    page = step.page;
    if (step.exhausted) {
      await saveCursor("TVDB", "MOVIE", slice, { phase: "WALK", position: page });
      console.log(`${year}: ${created} new, ${skipped} already stored. No further movies.`);
      return;
    }
    await saveCursor("TVDB", "MOVIE", slice, { phase: "POPULAR", position: page });
    if (step.done) break;
  }
  console.log(`${year}: ${created} new, ${skipped} already stored. Next page ${page}.`);
}

async function main() {
  const type = flagValue("--type");
  const take = takeOf(flagValue("--take"));
  console.log(dryRun ? "Dry run. The database will not be changed." : "Ingesting catalog titles.");
  if (type === "game") {
    const requested = [...new Set(flagValues("--platform"))];
    if (requested.length === 0) throw new Error(`Name at least one platform.\n${usage}`);
    const platforms: IngestPlatform[] = [];
    for (const slug of requested) {
      if (!isIngestPlatform(slug)) throw new Error(`${slug} is not a catalog platform.\n${usage}`);
      platforms.push(slug);
    }
    await ingestGames(platforms, take);
    return;
  }
  if (type === "movie") {
    const rawYear = flagValue("--year");
    const year = Number(rawYear);
    if (!rawYear || !Number.isInteger(year) || year < 1888 || year > 2100) throw new Error(`Pass a release year.\n${usage}`);
    await ingestMovies(year, take);
    return;
  }
  throw new Error(`Pass --type game or --type movie.\n${usage}`);
}

main()
  .catch((error) => {
    if (error instanceof IgdbLookupError || error instanceof TvdbLookupError) console.error(error.message);
    else console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
