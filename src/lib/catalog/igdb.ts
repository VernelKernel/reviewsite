import {
  igdbGameBody,
  igdbPlatformLookupBody,
  igdbSearchBody,
  igdbSlugsForFrame,
  parseIgdbGames,
  parseIgdbPlatformRows,
  type IgdbGame,
} from "./igdb-parse";

export class IgdbLookupError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "IgdbLookupError";
  }
}

export class IgdbMissing extends IgdbLookupError {
  constructor() {
    super("IGDB did not return that game.");
    this.name = "IgdbMissing";
  }
}

const TOKEN_URL = "https://id.twitch.tv/oauth2/token";
const GAMES_URL = "https://api.igdb.com/v4/games";
const PLATFORMS_URL = "https://api.igdb.com/v4/platforms";

let token: { value: string; expiresAt: number } | null = null;
let lastRequestAt = 0;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function pace() {
  const wait = lastRequestAt + 250 - Date.now();
  if (wait > 0) await sleep(wait);
  lastRequestAt = Date.now();
}

async function appToken(): Promise<string> {
  if (token && token.expiresAt > Date.now()) return token.value;
  const clientId = process.env.TWITCH_CLIENT_ID?.trim();
  const clientSecret = process.env.TWITCH_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret) throw new IgdbLookupError("TWITCH_CLIENT_ID is not set.");
  const body = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    grant_type: "client_credentials",
  });
  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new IgdbLookupError(`Twitch returned ${response.status}`);
  const payload = (await response.json()) as { access_token?: unknown; expires_in?: unknown };
  const accessToken = payload.access_token;
  const expiresIn = typeof payload.expires_in === "number" ? payload.expires_in : 0;
  if (typeof accessToken !== "string" || accessToken.length === 0) throw new IgdbLookupError("Twitch did not return a token.");
  token = { value: accessToken, expiresAt: Date.now() + Math.max(60, expiresIn - 60) * 1000 };
  return accessToken;
}

async function postIgdb(url: string, body: string): Promise<unknown> {
  let lastStatus = 0;
  let lastMessage = "IGDB request failed";
  for (let attempt = 0; attempt < 4; attempt += 1) {
    try {
      await pace();
      const accessToken = await appToken();
      const clientId = process.env.TWITCH_CLIENT_ID?.trim() ?? "";
      const response = await fetch(url, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Client-ID": clientId,
          Authorization: `Bearer ${accessToken}`,
        },
        body,
        signal: AbortSignal.timeout(15000),
      });
      lastStatus = response.status;
      if (response.status === 401 && attempt === 0) {
        token = null;
        continue;
      }
      if (response.status === 429 || response.status >= 500) {
        lastMessage = `IGDB returned ${response.status}`;
        await sleep(500 * 2 ** attempt);
        continue;
      }
      if (!response.ok) throw new IgdbLookupError(`IGDB returned ${response.status}`);
      return await response.json();
    } catch (error) {
      if (error instanceof IgdbLookupError) throw error;
      lastMessage = error instanceof Error ? error.message : "IGDB request failed";
      if (attempt === 3) break;
      await sleep(500 * 2 ** attempt);
    }
  }
  throw new IgdbLookupError(lastStatus ? `IGDB returned ${lastStatus} after retries` : lastMessage);
}

async function query(body: string): Promise<unknown> {
  return postIgdb(GAMES_URL, body);
}

export async function fetchIgdbSearch(title: string): Promise<unknown> {
  return query(igdbSearchBody(title));
}

export async function fetchIgdbGame(igdbId: number): Promise<IgdbGame> {
  const games = parseIgdbGames(await query(igdbGameBody(igdbId)));
  const game = games.find((item) => item.igdbId === igdbId) ?? games[0];
  if (!game) throw new IgdbMissing();
  return game;
}

export async function fetchIgdbPlatformIds(frameSlug: string): Promise<number[]> {
  const slugs = igdbSlugsForFrame(frameSlug);
  if (slugs.length === 0) return [];
  return parseIgdbPlatformRows(await postIgdb(PLATFORMS_URL, igdbPlatformLookupBody(slugs))).map((row) => row.id);
}

export async function fetchIgdbCatalogPage(body: string): Promise<IgdbGame[]> {
  return parseIgdbGames(await postIgdb(GAMES_URL, body));
}
