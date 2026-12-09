import { mapSteamLabels } from "../catalog/genres";
import { fetchIgdbGame, IgdbLookupError } from "../catalog/igdb";
import { steamArtwork } from "../catalog/media";
import { slugify, type AppDetails } from "../catalog/parse";
import { fetchSteamApp, fetchSteamPortraits } from "../catalog/steam-title";
import { prisma } from "../db/client";

export async function ensureIgdbWork(igdbId: number): Promise<string> {
  const existing = await prisma.work.findUnique({ where: { igdbId }, select: { id: true } });
  if (existing) return existing.id;

  const game = await fetchIgdbGame(igdbId);
  const steam = await steamDetails(game.steamAppId);
  const steamAppId = steam.appId;
  if (steamAppId) {
    const bySteam = await prisma.work.findUnique({ where: { steamAppId }, select: { id: true, igdbId: true } });
    if (bySteam) {
      if (!bySteam.igdbId) {
        await prisma.work.update({ where: { id: bySteam.id }, data: { igdbId: game.igdbId } });
      }
      return bySteam.id;
    }
  }

  const labels = mapSteamLabels(game.genres);
  const genreSlugs = [labels.primary, ...labels.secondary].filter((slug): slug is string => Boolean(slug));
  const genres = genreSlugs.length ? await prisma.genre.findMany({ where: { slug: { in: genreSlugs } } }) : [];
  const platformSlugs = [...game.platformSlugs];
  if (steam.details?.windows && !platformSlugs.includes("pc")) platformSlugs.push("pc");
  const platforms = platformSlugs.length
    ? await prisma.platform.findMany({ where: { slug: { in: platformSlugs } } })
    : [];
  const region = await prisma.region.findUnique({ where: { code: "WORLDWIDE" }, select: { id: true } });
  const releasedOn = game.releasedOn ?? steam.details?.releasedOn ?? null;
  const base = slugify(game.title);
  const collision = await prisma.work.findFirst({ where: { workType: "GAME", slug: base }, select: { id: true } });
  const slug = collision ? `${base.slice(0, 60)}-${game.igdbId}` : base;
  const portrait = steamAppId
    ? await fetchSteamPortraits([steamAppId])
        .then((portraits) => portraits.get(steamAppId) ?? null)
        .catch(() => null)
    : null;
  const artwork = steam.details
    ? steamArtwork(game.title, steam.details.headerImage, portrait ?? game.coverUrl)
    : game.coverUrl
      ? [{ kind: "POSTER" as const, src: game.coverUrl, alt: `Cover art for ${game.title}`, isPrimary: true, sortOrder: 0 }]
      : [];
  const aliases = [...game.alternativeTitles];
  if (steam.details && steam.details.title.toLowerCase() !== game.title.toLowerCase()) aliases.push(steam.details.title);

  try {
    const work = await prisma.work.create({
      data: {
        igdbId: game.igdbId,
        steamAppId,
        slug,
        title: game.title,
        workType: "GAME",
        status: "UNLISTED",
        synopsis: steam.details?.synopsis || game.summary || null,
        genres: {
          create: genres.map((genre) => ({
            genreId: genre.id,
            isPrimary: genre.slug === labels.primary,
          })),
        },
        platforms: platforms.length ? { create: platforms.map((platform) => ({ platformId: platform.id })) } : undefined,
        releases: releasedOn
          ? {
              create: [
                {
                  regionId: region?.id,
                  releasedOn: new Date(`${releasedOn}T00:00:00.000Z`),
                  status: "RELEASED",
                },
              ],
            }
          : undefined,
        media: artwork.length > 0 ? { create: artwork } : undefined,
        alternateTitles: aliases.length ? { create: aliases.map((title) => ({ title })) } : undefined,
      },
      select: { id: true },
    });
    return work.id;
  } catch (error) {
    const raced = await prisma.work.findFirst({
      where: {
        workType: "GAME",
        OR: [{ igdbId: game.igdbId }, ...(steamAppId ? [{ steamAppId }] : [])],
      },
      select: { id: true },
    });
    if (raced) return raced.id;
    throw error instanceof IgdbLookupError ? error : new IgdbLookupError("The game could not be saved.");
  }
}

async function steamDetails(appId: number | null): Promise<{ details: AppDetails | null; appId: number | null }> {
  if (!appId) return { details: null, appId: null };
  try {
    const details = await fetchSteamApp(appId);
    if (details?.type && details.type !== "game") return { details: null, appId: null };
    return { details, appId };
  } catch {
    return { details: null, appId };
  }
}
