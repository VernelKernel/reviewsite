"use client";

import { useState } from "react";
import type { HighlightPayload } from "@/lib/taste/highlights";
import { currentYear } from "@/lib/aggregation/taste";
import { dimensionPosterKind, highlightArtworkSrc, highlightPreviewKind, type PreviewKind } from "@/lib/taste/preview";
import { CoverSlot } from "./cover-slot";
import { TasteBrandDiamond } from "./taste-brand-diamond";
import { TasteCover } from "./taste-cover";
import { TasteDiamondMark } from "./taste-diamond-mark";

function rankingColumns(size: number) {
  return size <= 9 ? 3 : size <= 16 ? 4 : 5;
}

function posterKind(payload: HighlightPayload): PreviewKind {
  if (payload.template === "matters") {
    return dimensionPosterKind(payload.titles);
  }
  return highlightPreviewKind(payload);
}

function yearHeadline(payload: HighlightPayload): boolean {
  return (
    payload.headline === "Game reviewed" ||
    payload.headline === "Games reviewed" ||
    payload.headline === "Movie reviewed" ||
    payload.headline === "Movies reviewed"
  );
}

export function HighlightPoster({ payload }: { payload: HighlightPayload }) {
  const ranking = payload.template === "top";
  const mosaic = ["profile", "matters", "time"].includes(payload.template);
  const covers = payload.titles.slice(0, 7);
  const mosaicTiles = covers.length ? Math.ceil(7 / covers.length) * covers.length : 0;
  const art = highlightArtworkSrc(payload);
  const [artFailed, setArtFailed] = useState(false);
  const intended = posterKind(payload);
  const kind: PreviewKind = intended === "artwork" && (!art || artFailed) ? "placeholder" : intended;
  const slotTone = kind === "placeholder" ? "page" : "poster";
  const brandedYear = payload.template === "year" && kind === "branded";
  const brandedAxes = payload.template === "axes" && kind === "branded";

  return (
    <article
      className={`poster poster-${payload.template} preview-${kind}${ranking ? " ranking-poster" : ""}`}
      style={ranking ? { ["--ranking-columns" as string]: String(rankingColumns(payload.titles.length || 3)) } : undefined}
    >
      {kind === "placeholder" ? <TasteDiamondMark className="poster-watermark" /> : null}
      {brandedAxes ? <TasteBrandDiamond className="poster-axes-diamond" /> : null}
      {brandedYear ? <TasteDiamondMark className="poster-year-diamond" /> : null}
      {brandedYear && payload.period === "year" ? (
        <span className="poster-year-mark">{currentYear()}</span>
      ) : null}
      {kind === "artwork" && art && !ranking && !mosaic ? (
        <TasteCover className="poster-hero-cover" src={art} onUnavailable={() => setArtFailed(true)} />
      ) : null}
      {kind === "artwork" && mosaic && covers.length ? (
        <div className="matters-mosaic" aria-hidden="true">
          <div className="matters-mosaic-track">
            {Array.from({ length: mosaicTiles * 2 }, (_, index) => (
              <CoverSlot
                key={index}
                src={covers[index % covers.length]?.coverSrc ?? null}
                title={covers[index % covers.length]?.title ?? ""}
                tone="poster"
              />
            ))}
          </div>
        </div>
      ) : null}
      <div className="poster-brand">
        <span>FRAME</span>
        <small>{payload.template}</small>
      </div>
      <div className="poster-copy">
        {payload.template === "year" && payload.stat ? (
          <strong className="poster-stat">{payload.stat}</strong>
        ) : payload.stat ? (
          <strong className="poster-stat">
            {payload.stat} {payload.statSuffix ? <span>{payload.statSuffix}</span> : null}
          </strong>
        ) : null}
        {payload.template === "year" && yearHeadline(payload) ? (
          <p className="poster-year-label">{payload.headline}</p>
        ) : (
          <h2>
            {payload.headline.split("\n").map((line) => (
              <span key={line} className="poster-headline-line">
                {line}
              </span>
            ))}
          </h2>
        )}
        {payload.template === "year" && !payload.body ? null : <p>{payload.body}</p>}
        {kind === "placeholder" && payload.titles.length > 0 ? (
          <p className="poster-empty">
            {payload.titles.length} {payload.titles.length === 1 ? "title" : "titles"} · Artwork unavailable
          </p>
        ) : null}
        {payload.template === "axes" && payload.genreCount !== null ? (
          <div className="poster-pair">
            <div>
              <strong>
                {payload.enjoymentPositive} of {payload.genreCount}
              </strong>
              <small>Positive enjoyment</small>
            </div>
            <div>
              <strong>
                {payload.executionPositive} of {payload.genreCount}
              </strong>
              <small>Positive execution</small>
            </div>
          </div>
        ) : null}
        {payload.template === "spotlight" || payload.template === "exception" ? (
          payload.titles[0] ? <strong className="poster-game">{payload.titles[0].title}</strong> : null
        ) : null}
        {payload.includeFinding && payload.titles.length > 0 && payload.template !== "spotlight" && payload.template !== "exception" ? (
          ranking ? (
            <ol className="cover-strip">
              {payload.titles.map((title, index) => (
                <li key={title.id}>
                  <CoverSlot src={title.coverSrc} title={title.title} tone={slotTone} />
                  <span className="rank">#{index + 1}</span>
                  <strong>{title.title}</strong>
                </li>
              ))}
            </ol>
          ) : (
            <figure>
              <figcaption>{payload.finding}</figcaption>
              <ul className="matters-covers">
                {payload.titles.map((title) => (
                  <li key={title.id}>
                    <CoverSlot src={title.coverSrc} title={title.title} tone={slotTone} />
                  </li>
                ))}
              </ul>
            </figure>
          )
        ) : payload.includeFinding && payload.finding && payload.template !== "year" && payload.finding !== payload.body ? (
          <p>{payload.finding}</p>
        ) : null}
      </div>
      <footer className="poster-foot">
        <span>{payload.periodLabel}</span>
        <span>{payload.foot}</span>
      </footer>
    </article>
  );
}
