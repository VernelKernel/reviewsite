import type { CreatorRole } from "@/generated/prisma/client";
import { mapMovieGenres, MOVIE_GENRE_NAMES } from "../catalog/movie-genres";
import { slugify } from "../catalog/parse";
import { fetchTvdbMovie, TvdbLookupError, TvdbMissing } from "../catalog/tvdb";
import { parseTvdbMovie } from "../catalog/tvdb-parse";
import { prisma } from "../db/client";

export async function ensureTvdbWork(tvdbId: number, status: "PUBLISHED" | "UNLISTED" = "UNLISTED"): Promise<string> {
  const existing = await prisma.work.findUnique({ where: { tvdbId }, select: { id: true } });
  if (existing) return existing.id;

  const payload = await fetchTvdbMovie(tvdbId);
  const details = payload ? parseTvdbMovie(payload) : null;
  if (!details) throw new TvdbMissing();

  const labels = mapMovieGenres(details.genres);
  const genreSlugs = [labels.primary, ...labels.secondary].filter((slug): slug is string => Boolean(slug));
  const genres = await ensureGenres(genreSlugs);
  const credits = await ensureCredits(details.directors, details.writers, details.studios);
  const region = await prisma.region.findUnique({ where: { code: "WORLDWIDE" }, select: { id: true } });
  const base = slugify(details.title);
  const collision = await prisma.work.findFirst({ where: { workType: "MOVIE", slug: base }, select: { id: true } });
  const slug = collision ? `${base.slice(0, 60)}-${details.tvdbId}` : base;
  const posters = details.posters.map((src, index) => ({
    kind: "POSTER" as const,
    src,
    alt: index === 0 ? `Poster for ${details.title}` : `Alternate poster for ${details.title}`,
    isPrimary: index === 0,
    sortOrder: index,
  }));
  const backdrop = details.backdrop
    ? [{ kind: "KEY_ART" as const, src: details.backdrop, alt: `Backdrop for ${details.title}`, isPrimary: true, sortOrder: posters.length }]
    : [];

  try {
    const work = await prisma.work.create({
      data: {
        tvdbId: details.tvdbId,
        imdbId: details.imdbId,
        slug,
        title: details.title,
        workType: "MOVIE",
        status,
        synopsis: details.synopsis || null,
        genres: {
          create: genres.map((genre) => ({
            genreId: genre.id,
            isPrimary: genre.slug === labels.primary,
          })),
        },
        creators: {
          create: credits.map((credit, index) => ({
            creatorId: credit.id,
            role: credit.role,
            sortOrder: index,
          })),
        },
        releases: details.releasedOn
          ? {
              create: [
                {
                  regionId: region?.id,
                  releasedOn: new Date(`${details.releasedOn}T00:00:00.000Z`),
                  label: details.releaseLabel,
                  status: "RELEASED",
                },
              ],
            }
          : undefined,
        media: posters.length + backdrop.length > 0 ? { create: [...posters, ...backdrop] } : undefined,
      },
      select: { id: true },
    });
    return work.id;
  } catch (error) {
    const raced = await prisma.work.findFirst({
      where: {
        workType: "MOVIE",
        OR: [{ tvdbId: details.tvdbId }, ...(details.imdbId ? [{ imdbId: details.imdbId }] : [])],
      },
      select: { id: true },
    });
    if (raced) return raced.id;
    throw error instanceof TvdbLookupError ? error : new TvdbLookupError("The movie could not be saved.");
  }
}

async function ensureGenres(slugs: string[]) {
  if (slugs.length === 0) return [];
  const names = slugs
    .map((slug) => ({ slug, name: MOVIE_GENRE_NAMES[slug] }))
    .filter((genre): genre is { slug: string; name: string } => Boolean(genre.name));
  if (names.length > 0) await prisma.genre.createMany({ data: names, skipDuplicates: true });
  const genres = await prisma.genre.findMany({ where: { slug: { in: slugs } } });
  const bySlug = new Map(genres.map((genre) => [genre.slug, genre]));
  return slugs.map((slug) => bySlug.get(slug)).filter((genre): genre is NonNullable<typeof genre> => Boolean(genre));
}

async function ensureCredits(directors: string[], writers: string[], studios: string[]) {
  const wanted: { name: string; role: CreatorRole }[] = [
    ...directors.map((name) => ({ name, role: "DIRECTOR" as const })),
    ...writers.map((name) => ({ name, role: "WRITER" as const })),
    ...studios.map((name) => ({ name, role: "PUBLISHER" as const })),
  ];
  const credits: { id: string; role: CreatorRole }[] = [];
  const seen = new Set<string>();
  for (const credit of wanted) {
    const id = await creatorId(credit.name);
    const key = `${id}:${credit.role}`;
    if (seen.has(key)) continue;
    seen.add(key);
    credits.push({ id, role: credit.role });
  }
  return credits;
}

async function creatorId(name: string): Promise<string> {
  const slug = slugify(name);
  const existing = await prisma.creator.findUnique({ where: { slug }, select: { id: true } });
  if (existing) return existing.id;
  try {
    const created = await prisma.creator.create({ data: { slug, name }, select: { id: true } });
    return created.id;
  } catch {
    const raced = await prisma.creator.findUnique({ where: { slug }, select: { id: true } });
    if (raced) return raced.id;
    throw new TvdbLookupError("A creator could not be saved.");
  }
}
