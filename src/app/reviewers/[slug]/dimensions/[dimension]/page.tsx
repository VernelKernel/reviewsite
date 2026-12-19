import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CoverSlot } from "@/components/taste/cover-slot";
import { DimensionPicker } from "@/components/taste/dimension-picker";
import { HighlightPoster } from "@/components/taste/highlight-poster";
import { TasteShell } from "@/components/taste/taste-shell";
import { dimensionMatches, reviewsForCorpus } from "@/lib/aggregation/taste";
import { reviewerDimensionHref, reviewerDimensionsHref } from "@/lib/domain/labels";
import { MATTERED_LABEL, isMattered } from "@/lib/evaluations/mattered";
import { loadTasteContext, tasteQuery, type TasteSearch } from "@/lib/taste/context";
import { tasteDimensions } from "@/lib/taste/queries";
import type { HighlightPayload } from "@/lib/taste/highlights";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; dimension: string }>;
}): Promise<Metadata> {
  const { dimension } = await params;
  return { title: dimension };
}

export default async function ReviewerDimensionPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string; dimension: string }>;
  searchParams: Promise<TasteSearch>;
}) {
  const { slug, dimension: dimensionSlug } = await params;
  const search = await searchParams;
  const context = await loadTasteContext(slug, search);
  const dimensions = await tasteDimensions(context.workType);
  const dimension = dimensions.find((row) => row.slug === dimensionSlug);
  if (!dimension) notFound();

  const period = search.period === "year" ? "year" : "all";
  const level = search.level && isMattered(search.level) ? search.level : "MATTERS_A_LOT";
  const genre = search.genre ?? "";
  const corpus = reviewsForCorpus(context.reviews, context.workType, period);
  const { rated, matching } = dimensionMatches(corpus, dimension.slug, level, genre);
  const path = reviewerDimensionHref(context.reviewer.slug, dimension.slug);
  const genres = [...new Set(corpus.flatMap((review) => review.genres))].sort();

  const payload: HighlightPayload = {
    template: "matters",
    workType: context.workType,
    period,
    headline: `${dimension.name} · ${MATTERED_LABEL[level]}`,
    includeFinding: true,
    finding: "Matching titles",
    stat: String(matching.length),
    statSuffix: `of ${rated.length}`,
    body: rated.length
      ? `${dimension.name} was marked "${MATTERED_LABEL[level]}" in ${matching.length} of ${rated.length} reviews with a ${dimension.name.toLowerCase()} importance rating.`
      : "No importance ratings for this selection yet.",
    titles: matching.map((review) => ({
      id: review.id,
      title: review.title,
      href: review.href,
      coverSrc: review.coverSrc,
      visibility: review.visibility,
    })),
    enjoymentPositive: null,
    executionPositive: null,
    genreCount: null,
    periodLabel: period === "year" ? String(new Date().getFullYear()) : "All time",
    foot: genre || "All genres",
    genre,
  };

  return (
    <TasteShell
      slug={context.reviewer.slug}
      displayName={context.reviewer.displayName}
      current="dimensions"
      path={path}
      workType={context.workType}
      view={context.view}
      isOwner={context.isOwner}
      extra={{ period: period === "year" ? "year" : undefined, genre: genre || undefined, level }}
    >
      <p>
        <a href={`${reviewerDimensionsHref(context.reviewer.slug)}${tasteQuery({
          workType: context.workType,
          view: context.view,
          isOwner: context.isOwner,
          extra: { period: period === "year" ? "year" : undefined },
        })}`}>
          Back to Dimensions
        </a>
      </p>
      <h1>{dimension.name}</h1>
      <p className="taste-muted">{period === "year" ? new Date().getFullYear() : "All time"}</p>
      <div className="snapshot-workspace">
        <section className="taste-panel snapshot-settings" aria-label="Card settings">
          <DimensionPicker
            action={path}
            name="genre"
            value={genre}
            options={[{ value: "", label: "All genres" }, ...genres.map((name) => ({ value: name, label: name }))]}
            hidden={{
              ...(context.workType === "MOVIE" ? { work: "MOVIE" } : {}),
              ...(context.isOwner && context.view === "public" ? { view: "public" } : {}),
              ...(period === "year" ? { period: "year" } : {}),
              level,
            }}
            label="Genre"
          />
          <DimensionPicker
            action={path}
            name="level"
            value={level}
            options={[
              { value: "A_LITTLE", label: MATTERED_LABEL.A_LITTLE },
              { value: "QUITE_A_BIT", label: MATTERED_LABEL.QUITE_A_BIT },
              { value: "MATTERS_A_LOT", label: MATTERED_LABEL.MATTERS_A_LOT },
            ]}
            hidden={{
              ...(context.workType === "MOVIE" ? { work: "MOVIE" } : {}),
              ...(context.isOwner && context.view === "public" ? { view: "public" } : {}),
              ...(period === "year" ? { period: "year" } : {}),
              ...(genre ? { genre } : {}),
            }}
            label="Importance"
          />
        </section>
        <figure className="snapshot-preview">
          <HighlightPoster payload={payload} />
        </figure>
      </div>
      <section className="taste-panel taste-matches">
        <h2>Matching titles</h2>
        {matching.length === 0 ? (
          <p>No titles match this assessment.</p>
        ) : (
          <ul className="matches">
            {matching.map((review) => (
              <li key={review.id}>
                <CoverSlot src={review.coverSrc} title={review.title} />
                <a href={review.href}>{review.title}</a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </TasteShell>
  );
}
