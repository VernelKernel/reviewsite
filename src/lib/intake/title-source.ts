import type { WorkType } from "@/generated/prisma/client";
import { parseIgdbGames } from "../catalog/igdb-parse";
import { fetchIgdbSearch } from "../catalog/igdb";
import { fetchTvdbSearch } from "../catalog/tvdb";
import { parseTvdbHits } from "../catalog/tvdb-parse";
import { prisma } from "../db/client";
import { releaseYear, workArt } from "../works/present";
import { ensureIgdbWork } from "./game";
import { ensureTvdbWork } from "./movie";
import {
  gameSuggestions,
  movieSuggestions,
  type LibraryTitleRow,
  type ReviewTitleSuggestion,
  type SelectedReviewTitle,
} from "./title-search";

export async function searchReviewTitles(workType: WorkType, query: string): Promise<ReviewTitleSuggestion[]> {
  const q = query.trim();
  if ((workType !== "GAME" && workType !== "MOVIE") || q.length < 2 || q.length > 80) return [];
  const [library, catalog] = await Promise.all([
    findReviewTitleRows(workType, q),
    prisma.platform.findMany({ select: { slug: true, name: true } }),
  ]);
  const platformNames = new Map(catalog.map((platform) => [platform.slug, platform.name]));
  if (workType === "MOVIE") {
    try {
      return movieSuggestions(library, parseTvdbHits(await fetchTvdbSearch(q)));
    } catch (error) {
      console.error(`TheTVDB search failed: ${error instanceof Error ? error.message : "request failed"}`);
      return movieSuggestions(library, []);
    }
  }
  try {
    return gameSuggestions(library, parseIgdbGames(await fetchIgdbSearch(q)), platformNames);
  } catch (error) {
    console.error(`IGDB search failed: ${error instanceof Error ? error.message : "request failed"}`);
    return gameSuggestions(library, [], platformNames);
  }
}

export async function claimExternalTitle(input: {
  workType: WorkType;
  igdbId: number | null;
  tvdbId: number | null;
  platformSlug: string | null;
}): Promise<SelectedReviewTitle> {
  if (input.workType === "GAME") {
    if (!wholeId(input.igdbId)) throw new Error("IGDB id is missing.");
    return loadSelected(await ensureIgdbWork(input.igdbId), input.platformSlug);
  }
  if (!wholeId(input.tvdbId)) throw new Error("TheTVDB id is missing.");
  return loadSelected(await ensureTvdbWork(input.tvdbId), null);
}

async function findReviewTitleRows(workType: WorkType, query: string): Promise<LibraryTitleRow[]> {
  const works = await prisma.work.findMany({
    where: {
      status: { in: ["PUBLISHED", "UNLISTED"] },
      workType,
      OR: [
        { title: { contains: query, mode: "insensitive" } },
        { alternateTitles: { some: { title: { contains: query, mode: "insensitive" } } } },
      ],
    },
    select: {
      id: true,
      slug: true,
      title: true,
      igdbId: true,
      tvdbId: true,
      platforms: { select: { platform: { select: { id: true, slug: true, name: true } } } },
      releases: { select: { releasedOn: true } },
      media: {
        where: { visibility: "PUBLIC" },
        select: { kind: true, src: true, alt: true, isPrimary: true },
        orderBy: { sortOrder: "asc" },
      },
    },
    orderBy: { title: "asc" },
    take: 8,
  });
  return works.map((work) => {
    const art = workArt(work.media);
    const year = releaseYear(work.releases);
    return {
      id: work.id,
      slug: work.slug,
      title: work.title,
      year: year ? String(year) : null,
      coverUrl: art.tall?.src ?? art.wide?.src ?? null,
      igdbId: work.igdbId,
      tvdbId: work.tvdbId,
      platforms: work.platforms.map((row) => row.platform),
    };
  });
}

async function loadSelected(workId: string, platformSlug: string | null): Promise<SelectedReviewTitle> {
  const work = await prisma.work.findUnique({
    where: { id: workId },
    select: {
      id: true,
      slug: true,
      title: true,
      platforms: { select: { platform: { select: { id: true, slug: true, name: true } } } },
    },
  });
  if (!work) throw new Error("The title could not be saved.");
  const platform = platformSlug ? work.platforms.find((row) => row.platform.slug === platformSlug)?.platform : null;
  return {
    id: work.id,
    slug: work.slug,
    title: work.title,
    platform: platform ? { id: platform.id, name: platform.name } : null,
  };
}

function wholeId(value: number | null): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}
