import type { Metadata } from "next";
import { CatalogStage } from "@/components/works/catalog-stage";
import { listWorks, type CardWork } from "@/lib/works/queries";

export const metadata: Metadata = {
  title: "Games",
  description: "Games with structured evaluations instead of a single score.",
};

function genresIn(works: CardWork[]) {
  return [...new Map(works.flatMap((work) => work.genres.map((item) => [item.genre.slug, item.genre.name]))).entries()]
    .map(([slug, name]) => ({ slug, name }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export default async function GamesPage({
  searchParams,
}: {
  searchParams: Promise<{ genre?: string }>;
}) {
  const { genre: genreSlug } = await searchParams;
  const works = await listWorks("GAME");
  const genres = genresIn(works);
  const selected = genres.find((genre) => genre.slug === genreSlug);
  const unknownGenre = Boolean(genreSlug) && !selected;
  const scoped = !genreSlug ? works : selected ? works.filter((work) => work.genres.some((item) => item.genre.slug === selected.slug)) : [];

  return (
    <main className="page shell">
      <nav className="filters" aria-label="Genre">
        <a className="chip" href="/games" aria-current={!genreSlug ? "true" : undefined}>
          All works
        </a>
        {genres.map((genre) => (
          <a
            key={genre.slug}
            className="chip"
            href={`/games?genre=${genre.slug}`}
            aria-current={genre.slug === genreSlug ? "true" : undefined}
          >
            {genre.name}
          </a>
        ))}
      </nav>
      <CatalogStage
        title="Games"
        works={scoped}
        empty={unknownGenre ? "That genre is not in the catalog." : selected ? "Nothing published in this genre yet." : undefined}
      />
    </main>
  );
}
