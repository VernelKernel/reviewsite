import type { Metadata } from "next";
import { CatalogStage } from "@/components/works/catalog-stage";
import { listWorks } from "@/lib/works/queries";

export const metadata: Metadata = {
  title: "Games",
  description: "Games with structured evaluations instead of a single score.",
};

export default async function GamesPage() {
  const works = await listWorks("GAME");
  return (
    <main className="page shell">
      <CatalogStage kicker="Catalog" title="Games" works={works} />
    </main>
  );
}
