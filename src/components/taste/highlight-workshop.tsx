"use client";

import { useMemo, useState } from "react";
import { shareHighlight } from "@/lib/taste/actions";
import { buildHighlight, highlightIncludesPrivate, type HighlightChoices, type HighlightTemplate } from "@/lib/taste/highlights";
import type { TasteReview, TasteView, TasteWorkType } from "@/lib/taste/types";
import { HighlightPoster } from "./highlight-poster";

export function HighlightWorkshop({
  template,
  workType,
  view,
  reviews,
  initialPeriod = "all",
}: {
  template: HighlightTemplate;
  workType: TasteWorkType;
  view: TasteView;
  reviews: TasteReview[];
  initialPeriod?: "all" | "year";
}) {
  const corpus = reviews.filter((review) => review.workType === workType);
  const [choices, setChoices] = useState<HighlightChoices>({
    period: initialPeriod,
    headline: "",
    includeFinding: true,
    pickIds: corpus.slice(0, 9).map((review) => review.id),
    topSize: Math.min(9, Math.max(3, corpus.length)),
    genre: template === "axes" ? "" : (corpus[0]?.genres[0] ?? ""),
  });
  const [includePrivate, setIncludePrivate] = useState(false);
  const preview = useMemo(() => buildHighlight(template, workType, reviews, choices), [template, workType, reviews, choices]);
  const hasPrivate = highlightIncludesPrivate(preview);

  return (
    <div className="snapshot-workspace">
      <section className="taste-panel snapshot-settings" aria-label="Card settings">
        <label className="control-label">
          Period
          <select
            value={choices.period}
            onChange={(event) => setChoices((current) => ({ ...current, period: event.target.value === "year" ? "year" : "all" }))}
          >
            <option value="all">All time</option>
            <option value="year">{new Date().getFullYear()}</option>
          </select>
        </label>
        <label className="control-label">
          Customize headline
          <input
            type="text"
            maxLength={42}
            value={choices.headline}
            placeholder={preview.headline}
            onChange={(event) => setChoices((current) => ({ ...current, headline: event.target.value }))}
          />
        </label>
        {template === "spotlight" || template === "top" ? (
          <label className="control-label">
            {template === "top" ? "First title" : "Featured title"}
            <select
              value={choices.pickIds[0] ?? ""}
              onChange={(event) =>
                setChoices((current) => ({
                  ...current,
                  pickIds: [event.target.value, ...current.pickIds.filter((id) => id !== event.target.value)],
                }))
              }
            >
              {corpus.map((review) => (
                <option key={review.id} value={review.id}>
                  {review.title}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        {template === "top" ? (
          <label className="control-label">
            Number of titles
            <select
              value={choices.topSize}
              onChange={(event) => setChoices((current) => ({ ...current, topSize: Number(event.target.value) }))}
            >
              {Array.from({ length: Math.max(1, Math.min(28, corpus.length - 2)) }, (_, index) => index + 3).map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        {template === "top" && corpus.length < choices.topSize ? (
          <p className="taste-muted snapshot-rank-note">
            {corpus.length === 0
              ? `No ${workType === "MOVIE" ? "movies" : "games"} are available for this ranking.`
              : `${corpus.length} ${corpus.length === 1 ? (workType === "MOVIE" ? "movie is" : "game is") : workType === "MOVIE" ? "movies are" : "games are"} available for this ranking.`}
          </p>
        ) : null}
        {template === "matters" || template === "axes" ? (
          <label className="control-label">
            Genre
            <select value={choices.genre} onChange={(event) => setChoices((current) => ({ ...current, genre: event.target.value }))}>
              {template === "axes" ? <option value="">All genres</option> : null}
              {[...new Set(corpus.flatMap((review) => review.genres))].map((genre) => (
                <option key={genre} value={genre}>
                  {genre}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        <label className="control-label">
          <input
            type="checkbox"
            checked={choices.includeFinding}
            onChange={(event) => setChoices((current) => ({ ...current, includeFinding: event.target.checked }))}
          />{" "}
          Include supporting finding
        </label>
      </section>
      <figure className="snapshot-preview">
        <HighlightPoster payload={preview} />
        <figcaption>Recipient preview</figcaption>
      </figure>
      <form action={shareHighlight}>
        <input type="hidden" name="template" value={template} />
        <input type="hidden" name="workType" value={workType} />
        <input type="hidden" name="view" value={view} />
        <input type="hidden" name="period" value={choices.period} />
        <input type="hidden" name="headline" value={choices.headline} />
        <input type="hidden" name="includeFinding" value={choices.includeFinding ? "yes" : "no"} />
        <input type="hidden" name="pickIds" value={choices.pickIds.join(",")} />
        <input type="hidden" name="topSize" value={String(choices.topSize)} />
        <input type="hidden" name="genre" value={choices.genre} />
        <input type="hidden" name="includePrivate" value={includePrivate ? "yes" : "no"} />
        {hasPrivate ? (
          <label className="control-label">
            <input type="checkbox" checked={includePrivate} onChange={(event) => setIncludePrivate(event.target.checked)} /> Include
            titles from private reviews. Those titles become public on the shared card.
          </label>
        ) : null}
        <button className="btn btn-primary" type="submit">
          Share card
        </button>
      </form>
    </div>
  );
}
