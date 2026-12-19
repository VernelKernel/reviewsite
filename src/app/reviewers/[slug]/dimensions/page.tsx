import type { Metadata } from "next";
import { GalleryPreview } from "@/components/taste/gallery-preview";
import { TasteShell } from "@/components/taste/taste-shell";
import { dimensionMatches, reviewsForCorpus } from "@/lib/aggregation/taste";
import { reviewerDimensionHref, reviewerDimensionsHref } from "@/lib/domain/labels";
import { loadTasteContext, tasteQuery, type TasteSearch } from "@/lib/taste/context";
import { dimensionPreviewPrimary, dimensionPreviewSecondary } from "@/lib/taste/preview";
import { tasteDimensions } from "@/lib/taste/queries";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return { title: "Dimensions", alternates: { canonical: reviewerDimensionsHref(slug) } };
}

export default async function ReviewerDimensionsPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<TasteSearch>;
}) {
  const { slug } = await params;
  const search = await searchParams;
  const context = await loadTasteContext(slug, search);
  const period = search.period === "year" ? "year" : "all";
  const dimensions = await tasteDimensions(context.workType);
  const corpus = reviewsForCorpus(context.reviews, context.workType, period);
  const path = reviewerDimensionsHref(context.reviewer.slug);
  const query = tasteQuery({
    workType: context.workType,
    view: context.view,
    isOwner: context.isOwner,
    extra: { period: period === "year" ? "year" : undefined },
  });

  return (
    <TasteShell
      slug={context.reviewer.slug}
      displayName={context.reviewer.displayName}
      current="dimensions"
      path={path}
      workType={context.workType}
      view={context.view}
      isOwner={context.isOwner}
      extra={{ period: period === "year" ? "year" : undefined }}
    >
      <div className="snapshot-heading">
        <div>
          <h1 className="taste-page-title">Dimensions</h1>
          <p className="taste-muted">Explore what mattered in each review dimension.</p>
        </div>
        <div className="snapshot-period" role="group" aria-label="Period">
          <a
            href={`${path}${tasteQuery({ workType: context.workType, view: context.view, isOwner: context.isOwner })}`}
            aria-current={period === "all" ? "page" : undefined}
          >
            All time
          </a>
          <a
            href={`${path}${tasteQuery({
              workType: context.workType,
              view: context.view,
              isOwner: context.isOwner,
              extra: { period: "year" },
            })}`}
            aria-current={period === "year" ? "page" : undefined}
          >
            {new Date().getFullYear()}
          </a>
        </div>
      </div>
      {(["ENJOYMENT", "WORK"] as const).map((family) => (
        <section className="opening-section" key={family}>
          <h2>{family === "ENJOYMENT" ? "Enjoyment" : "Execution"}</h2>
          <div className="snapshot-gallery">
            {dimensions
              .filter((dimension) => dimension.family === family)
              .map((dimension) => {
                const { matching, rated } = dimensionMatches(corpus, dimension.slug, "MATTERS_A_LOT");
                const art = matching.find((review) => review.coverSrc)?.coverSrc ?? null;
                const kind = matching.length && art ? "artwork" : "placeholder";
                return (
                  <a
                    key={dimension.slug}
                    className="snapshot-tile opening-tile"
                    href={`${reviewerDimensionHref(context.reviewer.slug, dimension.slug)}${query}`}
                  >
                    <GalleryPreview
                      kind={kind}
                      art={art}
                      primary={dimensionPreviewPrimary(dimension)}
                      secondary={dimensionPreviewSecondary(matching.length, rated.length, Boolean(art))}
                      missingArtSecondary={dimensionPreviewSecondary(matching.length, rated.length, false)}
                    />
                    <span className="tile-label">{dimension.name}</span>
                  </a>
                );
              })}
          </div>
        </section>
      ))}
    </TasteShell>
  );
}
