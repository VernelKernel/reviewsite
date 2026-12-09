import { stripHtml } from "./parse";

export type TvdbHit = { tvdbId: number; title: string; year: string | null };

export type TvdbMovie = {
  tvdbId: number;
  imdbId: string | null;
  title: string;
  synopsis: string;
  releasedOn: string | null;
  releaseLabel: string | null;
  genres: string[];
  directors: string[];
  writers: string[];
  studios: string[];
  posters: string[];
  backdrop: string | null;
};

const POSTER = 14;
const BACKDROP = 15;
const ART_HOST = "https://artworks.thetvdb.com/";

const COUNTRY_LABEL: Record<string, string> = {
  usa: "United States",
  gbr: "United Kingdom",
  can: "Canada",
  aus: "Australia",
  fra: "France",
  deu: "Germany",
  jpn: "Japan",
  global: "Worldwide",
};

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function rows(value: unknown): Record<string, unknown>[] {
  if (!Array.isArray(value)) return [];
  return value.map(asRecord).filter((item): item is Record<string, unknown> => item !== null);
}

export function tvdbImageUrl(value: unknown): string | null {
  const raw = text(value);
  if (!raw.startsWith(ART_HOST)) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" || url.hostname !== "artworks.thetvdb.com") return null;
    return url.toString();
  } catch {
    return null;
  }
}

function tvdbIdFrom(record: Record<string, unknown>): number | null {
  const fromField = Number(record.tvdb_id ?? record.id);
  if (Number.isInteger(fromField) && fromField > 0) return fromField;
  const id = text(record.id);
  const match = /^movie-(\d+)$/.exec(id);
  if (!match) return null;
  const parsed = Number(match[1]);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

export function parseTvdbFilterPage(payload: unknown): { tvdbId: number; title: string }[] {
  const hits: { tvdbId: number; title: string }[] = [];
  for (const record of rows(asRecord(payload)?.data)) {
    const tvdbId = tvdbIdFrom(record);
    if (!tvdbId) continue;
    const title = text(record.name) || text(record.title) || `Movie ${tvdbId}`;
    hits.push({ tvdbId, title });
  }
  return hits;
}

export function parseTvdbHits(payload: unknown): TvdbHit[] {
  const data = asRecord(payload)?.data;
  const hits: TvdbHit[] = [];
  for (const record of rows(data)) {
    const kind = text(record.type) || text(record.primary_type);
    const id = text(record.id);
    if (kind && kind !== "movie") continue;
    if (!kind && !id.startsWith("movie-")) continue;
    const tvdbId = tvdbIdFrom(record);
    const title = text(record.name) || text(record.title);
    if (!tvdbId || !title) continue;
    const year = text(record.year);
    hits.push({ tvdbId, title, year: /^\d{4}$/.test(year) ? year : null });
  }
  return hits;
}

function names(value: unknown, limit: number): string[] {
  const found: string[] = [];
  for (const item of Array.isArray(value) ? value : []) {
    const name = typeof item === "string" ? item.trim() : text(asRecord(item)?.name);
    if (!name || found.includes(name)) continue;
    found.push(name);
    if (found.length >= limit) break;
  }
  return found;
}

function people(value: unknown, role: string, limit: number): string[] {
  const found: string[] = [];
  for (const record of rows(value)) {
    if (text(record.peopleType).toLowerCase() !== role) continue;
    const name = text(record.personName);
    if (!name || found.includes(name)) continue;
    found.push(name);
    if (found.length >= limit) break;
  }
  return found;
}

function englishOverview(record: Record<string, unknown>): string {
  const translations = asRecord(record.translations);
  for (const item of rows(translations?.overviewTranslations)) {
    if (text(item.language) !== "eng") continue;
    const overview = stripHtml(text(item.overview));
    if (overview) return overview.slice(0, 4000);
  }
  return "";
}

type ReleaseChoice = { date: string; country: string };

function releaseChoice(record: Record<string, unknown>): ReleaseChoice | null {
  const choices: ReleaseChoice[] = [];
  const push = (country: string, date: string) => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(date)) choices.push({ date, country: country.toLowerCase() });
  };
  for (const item of rows(record.releases)) push(text(item.country), text(item.date));
  const first = asRecord(record.first_release);
  if (first) push(text(first.country), text(first.date));
  return choices.find((item) => item.country === "usa") ?? choices.find((item) => item.country === "global") ?? choices[0] ?? null;
}

function artwork(record: Record<string, unknown>, type: number, limit: number): string[] {
  const scored = rows(record.artworks)
    .filter((item) => Number(item.type) === type)
    .map((item) => ({
      url: tvdbImageUrl(item.image),
      language: text(item.language).toLowerCase(),
      score: typeof item.score === "number" ? item.score : 0,
    }))
    .filter((item): item is { url: string; language: string; score: number } => Boolean(item.url));
  const english = scored.filter((item) => item.language === "eng" || item.language === "en");
  const pool = (english.length > 0 ? english : scored).sort((left, right) => right.score - left.score);
  const urls: string[] = [];
  for (const item of pool) {
    if (urls.includes(item.url)) continue;
    urls.push(item.url);
    if (urls.length >= limit) break;
  }
  return urls;
}

function imdbId(record: Record<string, unknown>): string | null {
  for (const item of rows(record.remoteIds)) {
    if (text(item.sourceName).toLowerCase() !== "imdb") continue;
    const id = text(item.id);
    if (/^tt\d{5,}$/.test(id)) return id;
  }
  return null;
}

export function parseTvdbMovie(payload: unknown): TvdbMovie | null {
  const root = asRecord(payload);
  const record = asRecord(root?.data) ?? root;
  if (!record) return null;
  const tvdbId = tvdbIdFrom(record);
  const title = text(record.name);
  if (!tvdbId || !title) return null;
  const release = releaseChoice(record);
  const posters = artwork(record, POSTER, 4);
  const backdrop = artwork(record, BACKDROP, 1)[0] ?? tvdbImageUrl(record.image);
  return {
    tvdbId,
    imdbId: imdbId(record),
    title,
    synopsis: englishOverview(record),
    releasedOn: release?.date ?? null,
    releaseLabel: release ? (COUNTRY_LABEL[release.country] ?? null) : null,
    genres: names(record.genres, 8),
    directors: people(record.characters, "director", 3),
    writers: people(record.characters, "writer", 3),
    studios: names(record.studios, 2),
    posters,
    backdrop: posters.includes(backdrop ?? "") ? null : backdrop,
  };
}
