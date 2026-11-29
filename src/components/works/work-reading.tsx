"use client";

import { useState, type ReactNode } from "react";
import { hiddenVertexPoints, type Focus, type VertexPointSettings } from "@/components/evaluations/dimension-shape";
import { landscapeCardPopulations, renderLandscapeCard, scopeLabel } from "@/components/evaluations/landscape-card";
import { ReviewLandscapeView } from "@/components/evaluations/review-landscape";
import type { ReviewCardModel } from "@/components/reviews/review-card";
import { ShareBanner } from "@/components/share/share-banner";
import { ReceptionColumns } from "@/components/works/reception-columns";
import type { ReviewLandscape, ShapeMode } from "@/lib/aggregation/landscape";
import {
  chooseAudienceList,
  defaultAudienceExperience,
  toggleAudienceOverall,
  type AudienceOverall,
} from "@/lib/evaluation/experience";

export type AudienceExperience = {
  landscapes: Record<AudienceOverall, ReviewLandscape>;
  reviews: Record<"all" | AudienceOverall, ReviewCardModel[]>;
};

export function WorkReading({
  critics,
  audience,
  totalEvaluations,
  clearHref,
  filteredNote,
  toolbar,
  share,
  card,
  criticReviews,
  audienceReviews,
  criticHref,
  audienceHref,
  children,
  experience,
}: {
  critics: ReviewLandscape;
  audience: ReviewLandscape;
  totalEvaluations: number;
  clearHref: string;
  filteredNote?: string;
  toolbar?: ReactNode;
  share: { title: string; path: string };
  card: { kind: string; period: string | null; filters: string[]; coverSrc: string | null };
  criticReviews: ReviewCardModel[];
  audienceReviews: ReviewCardModel[];
  criticHref: string;
  audienceHref: string;
  children?: ReactNode;
  /** Game pages pass banded audience data. Movies leave this unset. */
  experience?: AudienceExperience;
}) {
  const [requestedMode, setMode] = useState<ShapeMode>("both");
  const [requestedFocus, setFocus] = useState<Focus | null>(null);
  const [vertexPoints, setVertexPoints] = useState<VertexPointSettings>(hiddenVertexPoints);
  const [experienceState, setExperienceState] = useState(defaultAudienceExperience);
  const shownAudience = experience ? experience.landscapes[experienceState.overall] : audience;
  const shownAudienceReviews = experience ? experience.reviews[experienceState.list] : audienceReviews;
  const audienceReady = experience
    ? experience.landscapes.limited.sampleSize + experience.landscapes.substantial.sampleSize > 0
    : false;
  const mode: ShapeMode =
    (requestedMode === "critics" && critics.sampleSize === 0) ||
    (requestedMode === "audience" && shownAudience.sampleSize === 0 && !audienceReady)
      ? "both"
      : requestedMode;
  const twoRows = mode === "both" && critics.sampleSize > 0 && (shownAudience.sampleSize > 0 || audienceReady);
  const focus = twoRows ? requestedFocus : null;
  const scope: ShapeMode = focus ?? mode;
  const hasEvaluations = critics.sampleSize + shownAudience.sampleSize > 0 || audienceReady;
  const cardPopulations = landscapeCardPopulations(scope, critics, shownAudience);
  const singleLabel = cardPopulations.length === 1 ? scopeLabel(cardPopulations[0]) : null;

  return (
    <>
      <ReviewLandscapeView
        critics={critics}
        audience={shownAudience}
        audienceReady={audienceReady}
        audienceExperience={
          experience
            ? { overall: experienceState.overall, onToggle: () => setExperienceState((current) => toggleAudienceOverall(current)) }
            : undefined
        }
        mode={mode}
        onMode={(next) => {
          setMode(next);
          if (next !== "both") setFocus(null);
        }}
        focus={focus}
        onFocus={(population) => setFocus((current) => (current === population ? null : population))}
        totalEvaluations={totalEvaluations}
        clearHref={clearHref}
        filteredNote={filteredNote}
        toolbar={toolbar}
        share={share}
        vertexPoints={vertexPoints}
        onVertexPoints={setVertexPoints}
      />
      {hasEvaluations ? (
        <ShareBanner
          heading="Share this reading"
          body={
            singleLabel
              ? `Turn what these evaluations say into a card, then send the image. The card shows ${singleLabel}.`
              : "Critics and audience each get a card. Choose which image to download."
          }
          dialogHeading="Your share card"
          dialogNote={
            singleLabel
              ? `${singleLabel}, from published evaluations. Download it, or send it from here.`
              : "Each population has its own card, from published evaluations. Choose which image to download."
          }
          title={share.title}
          path={share.path}
          render={async () => {
            const images = [];
            for (const population of cardPopulations) {
              images.push({
                id: population,
                label: population === "critics" ? "Critics" : "Audience",
                file: await renderLandscapeCard({
                  title: share.title,
                  kind: card.kind,
                  url: `${window.location.origin}${share.path}`,
                  path: share.path,
                  host: window.location.host,
                  scope: population,
                  critics,
                  audience: shownAudience,
                  period: card.period,
                  filters: card.filters,
                  coverSrc: card.coverSrc,
                  showPoints: vertexPoints[population],
                }),
              });
            }
            return images;
          }}
        />
      ) : null}
      {children}
      <ReceptionColumns
        critics={criticReviews}
        audience={shownAudienceReviews}
        criticHref={criticHref}
        audienceHref={audienceHref}
        show={scope}
        audienceList={
          experience
            ? { value: experienceState.list, onChange: (value) => setExperienceState((current) => chooseAudienceList(current, value)) }
            : undefined
        }
      />
    </>
  );
}
