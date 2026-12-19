import type { Metadata } from "next";
import { GalleryPreview } from "@/components/taste/gallery-preview";
import { HighlightPoster } from "@/components/taste/highlight-poster";
import { HighlightsGallery } from "@/components/taste/highlights-gallery";
import { TasteShell } from "@/components/taste/taste-shell";
import { currentYear, reviewsForCorpus } from "@/lib/aggregation/taste";
import { reviewerHighlightHref, reviewerHighlightsHref } from "@/lib/domain/labels";
import { loadTasteContext, tasteQuery, type TasteSearch } from "@/lib/taste/context";
import {
  FEATURED_HIGHLIGHTS,
  HIGHLIGHT_TEMPLATES,
  buildHighlight,
  highlightName,
  publicHighlightPayload,
  type HighlightTemplate,
} from "@/lib/taste/highlights";
import { highlightArtworkSrc, highlightPreviewCopy, highlightPreviewKind, highlightPreviewSecondary } from "@/lib/taste/preview";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return { title: "Highlights", alternates: { canonical: reviewerHighlightsHref(slug) } };
}

const GALLERY_CARDS: HighlightTemplate[] = [
  "year",
  "axes",
  "top",
  "profile",
  "gap",
  "spotlight",
  "matters",
  "exception",
  "time",
];

export default async function ReviewerHighlightsPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<TasteSearch & { card?: string }>;
}) {
  const { slug } = await params;
  const search = await searchParams;
  const context = await loadTasteContext(slug, search);
  const period = search.period === "year" ? "year" : "all";
  const expanded = search.all === "1";
  const corpus = reviewsForCorpus(context.reviews, context.workType, period);
  const path = reviewerHighlightsHref(context.reviewer.slug);
  const cards = expanded ? GALLERY_CARDS : FEATURED_HIGHLIGHTS;
  const query = (extra: Record<string, string | undefined> = {}) =>
    tasteQuery({
      workType: context.workType,
      view: context.view,
      isOwner: context.isOwner,
      extra: {
        period: period === "year" ? "year" : undefined,
        all: expanded ? "1" : undefined,
        ...extra,
      },
    });
  const galleryQuery = (all?: string) =>
    tasteQuery({
      workType: context.workType,
      view: context.view,
      isOwner: context.isOwner,
      extra: { period: period === "year" ? "year" : undefined, all },
    });

  return (
    <TasteShell
      slug={context.reviewer.slug}
      displayName={context.reviewer.displayName}
      current="highlights"
      path={path}
      workType={context.workType}
      view={context.view}
      isOwner={context.isOwner}
      extra={{ period: period === "year" ? "year" : undefined, all: expanded ? "1" : undefined }}
    >
      <div className="snapshot-heading">
        <div>
          <h1 className="taste-page-title">Highlights</h1>
          <p className="taste-muted">{context.isOwner ? "Choose a card to customize." : "Cards from published reviews."}</p>
        </div>
        <div className="snapshot-period" role="group" aria-label="Period">
          <a
            href={`${path}${tasteQuery({
              workType: context.workType,
              view: context.view,
              isOwner: context.isOwner,
              extra: { all: expanded ? "1" : undefined },
            })}`}
            aria-current={period === "all" ? "page" : undefined}
          >
            All time
          </a>
          <a
            href={`${path}${tasteQuery({
              workType: context.workType,
              view: context.view,
              isOwner: context.isOwner,
              extra: { period: "year", all: expanded ? "1" : undefined },
            })}`}
            aria-current={period === "year" ? "page" : undefined}
          >
            {currentYear()}
          </a>
        </div>
      </div>
      <HighlightsGallery
        expanded={expanded}
        expandHref={`${path}${galleryQuery("1")}`}
        collapseHref={`${path}${galleryQuery()}`}
      >
        {cards.map((template) => {
          const payload = publicHighlightPayload(
            buildHighlight(template, context.workType, context.reviews, {
              period,
              headline: "",
              includeFinding: true,
              pickIds: corpus.map((review) => review.id),
              topSize: Math.min(9, Math.max(3, corpus.length)),
              genre: "",
            }),
          );
          const href = context.isOwner
            ? `${reviewerHighlightHref(context.reviewer.slug, template)}${query()}`
            : `${path}${query({ card: template })}`;
          const kind = highlightPreviewKind(payload);
          const art = highlightArtworkSrc(payload);
          const copy = highlightPreviewCopy(payload, kind);
          return (
            <a key={template} className="snapshot-tile" href={href}>
              <GalleryPreview
                kind={kind}
                template={template}
                art={art}
                covers={payload.titles.map((title) => ({ src: title.coverSrc, title: title.title }))}
                primary={copy.primary}
                secondary={copy.secondary}
                stat={copy.stat}
                missingArtSecondary={highlightPreviewSecondary(payload, "placeholder")}
                yearMark={template === "year" && period === "year" ? String(currentYear()) : null}
              />
              <span className="tile-label">{highlightName(template, context.workType, period)}</span>
            </a>
          );
        })}
      </HighlightsGallery>
      {!context.isOwner && search.card ? (
        <figure className="snapshot-preview">
          <HighlightPoster
            payload={publicHighlightPayload(
              buildHighlight(
                HIGHLIGHT_TEMPLATES.includes(search.card as (typeof HIGHLIGHT_TEMPLATES)[number])
                  ? (search.card as (typeof HIGHLIGHT_TEMPLATES)[number])
                  : "year",
                context.workType,
                context.reviews,
                {
                  period,
                  headline: "",
                  includeFinding: true,
                  pickIds: corpus.map((review) => review.id),
                  topSize: Math.min(9, Math.max(3, corpus.length)),
                  genre: "",
                },
              ),
            )}
          />
        </figure>
      ) : null}
    </TasteShell>
  );
}
