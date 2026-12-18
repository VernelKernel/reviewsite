import type { IgdbGame } from "../catalog/igdb-parse";
import type { TvdbHit } from "../catalog/tvdb-parse";

export const REVIEW_TITLE_LIMIT = 8;

export type LibraryTitleRow = {
  id: string;
  slug: string;
  title: string;
  year: string | null;
  coverUrl: string | null;
  igdbId: number | null;
  tvdbId: number | null;
  platforms: { id: string; slug: string; name: string }[];
};

export type ReviewTitleSuggestion = {
  key: string;
  title: string;
  year: string | null;
  coverUrl: string | null;
  platformName: string | null;
  platformSlug: string | null;
  platformId: string | null;
  workId: string | null;
  workSlug: string | null;
  igdbId: number | null;
  tvdbId: number | null;
};

export type SelectedReviewTitle = {
  id: string;
  slug: string;
  title: string;
  platform: { id: string; name: string } | null;
};

export function gameSuggestions(
  library: LibraryTitleRow[],
  games: IgdbGame[],
  platformNames: ReadonlyMap<string, string>,
): ReviewTitleSuggestion[] {
  const knownIgdb = new Set(library.flatMap((row) => (row.igdbId ? [row.igdbId] : [])));
  const rows = library.flatMap((row) => libraryRows(row));
  for (const game of games) {
    if (knownIgdb.has(game.igdbId)) continue;
    rows.push(...igdbRows(game, platformNames));
  }
  return rows.slice(0, REVIEW_TITLE_LIMIT);
}

export function movieSuggestions(library: LibraryTitleRow[], hits: TvdbHit[]): ReviewTitleSuggestion[] {
  const knownTvdb = new Set(library.flatMap((row) => (row.tvdbId ? [row.tvdbId] : [])));
  const rows = library.flatMap((row) => libraryRows(row));
  for (const hit of hits) {
    if (knownTvdb.has(hit.tvdbId)) continue;
    rows.push({
      key: `tvdb:${hit.tvdbId}`,
      title: hit.title,
      year: hit.year,
      coverUrl: null,
      platformName: null,
      platformSlug: null,
      platformId: null,
      workId: null,
      workSlug: null,
      igdbId: null,
      tvdbId: hit.tvdbId,
    });
  }
  return rows.slice(0, REVIEW_TITLE_LIMIT);
}

export function selectedFromLibrary(hit: ReviewTitleSuggestion): SelectedReviewTitle | null {
  if (!hit.workId || !hit.workSlug) return null;
  return {
    id: hit.workId,
    slug: hit.workSlug,
    title: hit.title,
    platform: hit.platformId && hit.platformName ? { id: hit.platformId, name: hit.platformName } : null,
  };
}

function libraryRows(row: LibraryTitleRow): ReviewTitleSuggestion[] {
  const platforms = [...row.platforms].sort((left, right) => left.name.localeCompare(right.name));
  if (platforms.length === 0) return [librarySuggestion(row, null)];
  return platforms.map((platform) => librarySuggestion(row, platform));
}

function librarySuggestion(
  row: LibraryTitleRow,
  platform: { id: string; slug: string; name: string } | null,
): ReviewTitleSuggestion {
  return {
    key: `library:${row.id}:${platform?.id ?? "none"}`,
    title: row.title,
    year: row.year,
    coverUrl: row.coverUrl,
    platformName: platform?.name ?? null,
    platformSlug: platform?.slug ?? null,
    platformId: platform?.id ?? null,
    workId: row.id,
    workSlug: row.slug,
    igdbId: row.igdbId,
    tvdbId: row.tvdbId,
  };
}

function igdbRows(game: IgdbGame, platformNames: ReadonlyMap<string, string>): ReviewTitleSuggestion[] {
  const platforms = uniquePlatforms(game.platformSlugs, platformNames);
  const year = game.releasedOn?.slice(0, 4) ?? null;
  if (platforms.length === 0) {
    return [
      {
        key: `igdb:${game.igdbId}:none`,
        title: game.title,
        year,
        coverUrl: game.coverUrl,
        platformName: null,
        platformSlug: null,
        platformId: null,
        workId: null,
        workSlug: null,
        igdbId: game.igdbId,
        tvdbId: null,
      },
    ];
  }
  return platforms.map((platform) => ({
    key: `igdb:${game.igdbId}:${platform.slug}`,
    title: game.title,
    year,
    coverUrl: game.coverUrl,
    platformName: platform.name,
    platformSlug: platform.slug,
    platformId: null,
    workId: null,
    workSlug: null,
    igdbId: game.igdbId,
    tvdbId: null,
  }));
}

function uniquePlatforms(slugs: string[], platformNames: ReadonlyMap<string, string>): { slug: string; name: string }[] {
  const found: { slug: string; name: string }[] = [];
  for (const slug of slugs) {
    if (found.some((platform) => platform.slug === slug)) continue;
    const name = platformNames.get(slug);
    if (!name) continue;
    found.push({ slug, name });
  }
  return found.sort((left, right) => left.name.localeCompare(right.name));
}
