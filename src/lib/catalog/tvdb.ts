import { parseTvdbFilterPage } from "./tvdb-parse";

export class TvdbLookupError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TvdbLookupError";
  }
}

export class TvdbMissing extends TvdbLookupError {
  constructor() {
    super("TheTVDB did not return that movie.");
    this.name = "TvdbMissing";
  }
}

const BASE = "https://api4.thetvdb.com/v4";

let session: { token: string; expiresAt: number } | null = null;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function login(): Promise<string> {
  if (session && session.expiresAt > Date.now()) return session.token;
  const apikey = process.env.THETVDB_API_KEY?.trim();
  if (!apikey) throw new TvdbLookupError("THETVDB_API_KEY is not set.");
  const response = await fetch(`${BASE}/login`, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({ apikey }),
    signal: AbortSignal.timeout(15000),
  });
  if (response.status === 401) throw new TvdbLookupError("TheTVDB rejected the API key.");
  if (!response.ok) throw new TvdbLookupError(`TheTVDB returned ${response.status}`);
  const payload = (await response.json()) as { data?: { token?: unknown } };
  const token = payload.data?.token;
  if (typeof token !== "string" || token.length === 0) throw new TvdbLookupError("TheTVDB did not return a token.");
  session = { token, expiresAt: Date.now() + 25 * 24 * 60 * 60 * 1000 };
  return token;
}

async function tvdbGet(path: string): Promise<unknown> {
  let lastStatus = 0;
  let lastMessage = "TheTVDB request failed";
  for (let attempt = 0; attempt < 4; attempt += 1) {
    try {
      const token = await login();
      const response = await fetch(`${BASE}${path}`, {
        headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(15000),
      });
      lastStatus = response.status;
      if (response.status === 401 && attempt === 0) {
        session = null;
        continue;
      }
      if (response.status === 404) return null;
      if (response.status === 429 || response.status >= 500) {
        lastMessage = `TheTVDB returned ${response.status}`;
        await sleep(500 * 2 ** attempt);
        continue;
      }
      if (!response.ok) throw new TvdbLookupError(`TheTVDB returned ${response.status}`);
      return await response.json();
    } catch (error) {
      if (error instanceof TvdbLookupError) throw error;
      lastMessage = error instanceof Error ? error.message : "TheTVDB request failed";
      if (attempt === 3) break;
      await sleep(500 * 2 ** attempt);
    }
  }
  throw new TvdbLookupError(lastStatus ? `TheTVDB returned ${lastStatus} after retries` : lastMessage);
}

export async function fetchTvdbSearch(title: string): Promise<unknown> {
  const params = new URLSearchParams({ query: title, type: "movie", limit: "8" });
  return tvdbGet(`/search?${params}`);
}

export async function fetchTvdbMovie(tvdbId: number): Promise<unknown> {
  return tvdbGet(`/movies/${tvdbId}/extended?meta=translations`);
}

export function tvdbMovieFilterPath(year: number, page: number): string {
  if (!Number.isInteger(year) || year < 1888 || year > 2100) throw new Error("Year must be a release year.");
  if (!Number.isInteger(page) || page < 0) throw new Error("Page must be a whole number.");
  const params = new URLSearchParams({ year: String(year), sort: "score", lang: "eng", page: String(page) });
  return `/movies/filter?${params}`;
}

export async function fetchTvdbMoviePage(year: number, page: number): Promise<{ tvdbId: number; title: string }[]> {
  return parseTvdbFilterPage(await tvdbGet(tvdbMovieFilterPath(year, page)));
}
