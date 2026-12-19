"use client";

import { useState } from "react";
import type { PreviewKind } from "@/lib/taste/preview";
import { CoverSlot } from "./cover-slot";
import { TasteBrandDiamond } from "./taste-brand-diamond";
import { TasteCover } from "./taste-cover";
import { TasteDiamondMark } from "./taste-diamond-mark";

export function GalleryPreview({
  kind,
  template,
  art,
  covers = [],
  primary,
  secondary,
  stat,
  missingArtSecondary,
  yearMark,
}: {
  kind: PreviewKind;
  template?: string;
  art?: string | null;
  covers?: { src: string | null; title: string }[];
  primary: string;
  secondary: string;
  stat?: string | null;
  missingArtSecondary?: string;
  yearMark?: string | null;
}) {
  const [artFailed, setArtFailed] = useState(false);
  const artworkReady = kind === "artwork" && Boolean(art) && !artFailed;
  const resolved: PreviewKind = kind === "artwork" && !artworkReady ? "placeholder" : kind;
  const meta = resolved === "placeholder" && kind === "artwork" ? (missingArtSecondary ?? secondary) : secondary;
  const ranking = template === "top" && resolved === "branded" && covers.length > 0;
  const spotlight = (template === "spotlight" || template === "exception") && artworkReady;
  const axes = template === "axes" && resolved === "branded";
  const year = template === "year" && resolved === "branded";

  return (
    <span
      className={`tile-preview preview-${resolved}${resolved === "branded" && template ? ` poster-${template}` : ""}${ranking ? " tile-ranking" : ""}${spotlight ? " tile-spotlight" : ""}${axes ? " tile-axes" : ""}${year ? " tile-year" : ""}`}
      aria-hidden="true"
    >
      {resolved === "placeholder" ? <TasteDiamondMark className="tile-watermark" /> : null}
      {axes ? <TasteBrandDiamond className="tile-axes-diamond" /> : null}
      {year ? <TasteDiamondMark className="tile-year-diamond" /> : null}
      {year && yearMark ? <span className="tile-year-mark">{yearMark}</span> : null}
      {artworkReady && art && !ranking ? (
        <TasteCover className="tile-hero-cover" src={art} onUnavailable={() => setArtFailed(true)} />
      ) : null}
      {ranking ? (
        <>
          <span className="tile-cover-row">
            {covers.slice(0, 3).map((cover) => (
              <CoverSlot key={`${cover.title}-${cover.src ?? "none"}`} src={cover.src} title={cover.title} tone="poster" />
            ))}
          </span>
          <span className="tile-artwork">
            <span className="tile-cover-copy">
              <strong>{primary}</strong>
            </span>
          </span>
        </>
      ) : (
        <span className="tile-artwork">
          <span className="tile-cover-copy">
            {stat ? <strong className="tile-number">{stat}</strong> : null}
            <strong>{primary}</strong>
            {meta ? <small className="tile-empty">{meta}</small> : null}
          </span>
        </span>
      )}
    </span>
  );
}
