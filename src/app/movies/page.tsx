import type { Metadata } from "next";
import { CatalogStage } from "@/components/works/catalog-stage";
import { listWorks } from "@/lib/works/queries";

export const metadata: Metadata = {
  title: "Movies",
  description: "Movies with structured evaluations instead of a single score.",
};

export default async function MoviesPage() {
  const works = await listWorks("MOVIE");
  return (
    <main className="page shell">
      <CatalogStage kicker="Catalog" title="Movies" works={works} />
    </main>
  );
}
