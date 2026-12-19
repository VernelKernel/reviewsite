import type { Metadata } from "next";
import { OverviewPanel } from "@/components/taste/overview-panel";
import { TasteShell } from "@/components/taste/taste-shell";
import { reviewsForCorpus } from "@/lib/aggregation/taste";
import { reviewerOverviewHref } from "@/lib/domain/labels";
import { loadTasteContext, type TasteSearch } from "@/lib/taste/context";
import { tasteDimensions } from "@/lib/taste/queries";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return { title: "Overview", alternates: { canonical: reviewerOverviewHref(slug) } };
}

export default async function ReviewerOverviewPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<TasteSearch & { layout?: string }>;
}) {
  const { slug } = await params;
  const search = await searchParams;
  const context = await loadTasteContext(slug, search);
  const dimensions = await tasteDimensions(context.workType);
  const corpus = reviewsForCorpus(context.reviews, context.workType);

  return (
    <TasteShell
      slug={context.reviewer.slug}
      displayName={context.reviewer.displayName}
      current="overview"
      path={reviewerOverviewHref(context.reviewer.slug)}
      workType={context.workType}
      view={context.view}
      isOwner={context.isOwner}
    >
      <div className="taste-top">
        <div>
          <h1 className="taste-page-title">Overview</h1>
          <p className="taste-muted">
            {corpus.length} {corpus.length === 1 ? "review" : "reviews"}
            {context.isOwner ? (context.view === "private" ? " · Only you" : " · Public view") : ""}
          </p>
        </div>
      </div>
      <OverviewPanel
        slug={context.reviewer.slug}
        reviews={context.reviews}
        dimensions={dimensions}
        workType={context.workType}
        view={context.view}
        isOwner={context.isOwner}
        layout={search.layout === "horizontal" ? "horizontal" : "vertical"}
        dimensionSlug={search.dimension ?? dimensions[0]?.slug ?? ""}
        genre={search.genre}
        axis={search.axis}
        level={search.level}
      />
    </TasteShell>
  );
}
