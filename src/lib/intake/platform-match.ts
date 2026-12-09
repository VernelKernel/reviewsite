import { normalizeTitle } from "./normalize";

/** Steam is the store behind a PC review. Other platforms stay on IGDB. */
export function steamCoversPlatform(platformSlug: string): boolean {
  return platformSlug === "pc";
}

export function exactTitleIds(normalized: string, candidates: { id: string; title: string }[]): string[] {
  const ids: string[] = [];
  for (const candidate of candidates) {
    if (normalizeTitle(candidate.title) !== normalized || ids.includes(candidate.id)) continue;
    ids.push(candidate.id);
  }
  return ids;
}

export function onPlatform<T extends { platformSlugs: string[] }>(platformSlug: string, candidates: T[]): T[] {
  return candidates.filter((candidate) => candidate.platformSlugs.includes(platformSlug));
}
