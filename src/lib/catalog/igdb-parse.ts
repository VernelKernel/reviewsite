export type IgdbHit = { igdbId: number; title: string; year: string | null; platformSlugs: string[] };

export type IgdbGame = {
  igdbId: number;
  title: string;
  summary: string;
  steamAppId: number | null;
  releasedOn: string | null;
  genres: string[];
  platformSlugs: string[];
  coverUrl: string | null;
  alternativeTitles: string[];
};

const STEAM_SOURCE = 1;

const IGDB_GAME_FIELDS =
  "name,summary,first_release_date,cover.image_id,genres.name,platforms.slug,external_games.uid,external_games.category,alternative_names.name";

const IGDB_CATALOG_WHERE = "game_type = (0,4,8,9,11) & version_parent = null & cover != null";

const PLATFORM_SLUGS: Record<string, string> = {
  pc: "pc",
  win: "pc",
  mac: "pc",
  linux: "pc",
  ps4: "playstation-4",
  ps5: "playstation-5",
  xboxone: "xbox-one",
  "series-x": "xbox-series",
  "series-x-s": "xbox-series",
  switch: "switch",
  "switch-2": "switch-2",
  "nintendo-switch-2": "switch-2",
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

function positiveInt(value: unknown): number | null {
  const number = typeof value === "number" ? value : Number(value);
  if (!Number.isInteger(number) || number <= 0) return null;
  return number;
}

export function igdbSearchBody(title: string): string {
  const term = title.replace(/[\\";\r\n]/g, " ").replace(/\s+/g, " ").trim().slice(0, 120);
  return [
    `search "${term}";`,
    `fields ${IGDB_GAME_FIELDS};`,
    "where game_type = (0,4,8,9,11) & version_parent = null;",
    "limit 8;",
  ].join(" ");
}

export function igdbGameBody(igdbId: number): string {
  return [`where id = ${igdbId};`, `fields ${IGDB_GAME_FIELDS};`, "limit 1;"].join(" ");
}

export function igdbSlugsForFrame(frameSlug: string): string[] {
  return Object.entries(PLATFORM_SLUGS)
    .filter(([, frame]) => frame === frameSlug)
    .map(([slug]) => slug);
}

export function igdbPlatformLookupBody(slugs: string[]): string {
  const quoted = slugs.map((slug) => `"${slug.replace(/[^a-z0-9-]/gi, "")}"`).join(",");
  return `fields id,slug; where slug = (${quoted}); limit ${Math.max(slugs.length, 1)};`;
}

export function parseIgdbPlatformRows(payload: unknown): { id: number; slug: string }[] {
  const rowsOut: { id: number; slug: string }[] = [];
  for (const record of rows(payload)) {
    const id = positiveInt(record.id);
    const slug = text(record.slug);
    if (!id || !slug) continue;
    rowsOut.push({ id, slug });
  }
  return rowsOut;
}

function wholeNumber(value: number, label: string): number {
  if (!Number.isInteger(value) || value < 0) throw new Error(`${label} must be a whole number.`);
  return value;
}

function platformIdList(platformIds: number[]): string {
  if (platformIds.length === 0) throw new Error("A platform id is required.");
  return platformIds.map((id) => wholeNumber(id, "Platform id")).join(",");
}

export function igdbPopularBody(platformIds: number[], offset: number, limit: number): string {
  return [
    `fields id,${IGDB_GAME_FIELDS};`,
    `where platforms = (${platformIdList(platformIds)}) & ${IGDB_CATALOG_WHERE};`,
    "sort total_rating_count desc;",
    `limit ${wholeNumber(limit, "Limit")};`,
    `offset ${wholeNumber(offset, "Offset")};`,
  ].join(" ");
}

export function igdbWalkBody(platformIds: number[], afterId: number, limit: number): string {
  return [
    `fields id,${IGDB_GAME_FIELDS};`,
    `where id > ${wholeNumber(afterId, "Cursor")} & platforms = (${platformIdList(platformIds)}) & ${IGDB_CATALOG_WHERE};`,
    "sort id asc;",
    `limit ${wholeNumber(limit, "Limit")};`,
  ].join(" ");
}

export function framePlatformSlug(igdbSlug: string): string | null {
  return PLATFORM_SLUGS[igdbSlug] ?? null;
}

function releasedOn(value: unknown): string | null {
  const seconds = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(seconds) || seconds <= 0) return null;
  const date = new Date(seconds * 1000);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10);
}

function coverUrl(value: unknown): string | null {
  const imageId = text(asRecord(value)?.image_id);
  if (!/^[a-zA-Z0-9]+$/.test(imageId)) return null;
  return `https://images.igdb.com/igdb/image/upload/t_cover_big/${imageId}.jpg`;
}

function steamAppId(value: unknown): number | null {
  for (const row of rows(value)) {
    if (positiveInt(row.category) !== STEAM_SOURCE) continue;
    const appId = positiveInt(row.uid);
    if (appId) return appId;
  }
  return null;
}

function names(value: unknown, title: string): string[] {
  const found: string[] = [];
  for (const row of rows(value)) {
    const name = text(row.name);
    if (!name || name.toLowerCase() === title.toLowerCase() || found.includes(name)) continue;
    found.push(name);
  }
  return found.slice(0, 8);
}

function labels(value: unknown, key: "name" | "slug"): string[] {
  const found: string[] = [];
  for (const row of rows(value)) {
    const label = text(row[key]);
    if (!label || found.includes(label)) continue;
    found.push(label);
  }
  return found;
}

export function parseIgdbGames(payload: unknown): IgdbGame[] {
  const games: IgdbGame[] = [];
  for (const record of rows(payload)) {
    const igdbId = positiveInt(record.id);
    const title = text(record.name);
    if (!igdbId || !title) continue;
    const platformSlugs: string[] = [];
    for (const slug of labels(record.platforms, "slug")) {
      const frame = framePlatformSlug(slug);
      if (frame && !platformSlugs.includes(frame)) platformSlugs.push(frame);
    }
    games.push({
      igdbId,
      title,
      summary: text(record.summary),
      steamAppId: steamAppId(record.external_games),
      releasedOn: releasedOn(record.first_release_date),
      genres: labels(record.genres, "name"),
      platformSlugs,
      coverUrl: coverUrl(record.cover),
      alternativeTitles: names(record.alternative_names, title),
    });
  }
  return games;
}

export function parseIgdbHits(payload: unknown): IgdbHit[] {
  return parseIgdbGames(payload).map((game) => ({
    igdbId: game.igdbId,
    title: game.title,
    year: game.releasedOn?.slice(0, 4) ?? null,
    platformSlugs: game.platformSlugs,
  }));
}
