import type { HighlightPayload, HighlightTemplate } from "./highlights";
import { topHeadline, workNoun } from "./highlights";
import type { TasteDimension } from "./types";

export type PreviewKind = "placeholder" | "artwork" | "branded";

const BRANDED_HIGHLIGHTS: HighlightTemplate[] = ["axes", "year", "gap", "top"];

export function dimensionPreviewPrimary(dimension: Pick<TasteDimension, "name" | "description">): string {
  const description = dimension.description?.trim();
  return description || dimension.name;
}

export function dimensionPreviewSecondary(matching: number, rated: number, hasArtwork: boolean): string {
  if (matching > 0) {
    const count = `${matching} marked Matters a lot`;
    return hasArtwork ? count : `${count} · Artwork unavailable`;
  }
  if (rated > 0) return "No titles at this importance level";
  return "No ratings yet";
}

export function highlightHasContent(payload: HighlightPayload): boolean {
  if (payload.template === "axes") return (payload.genreCount ?? 0) > 0;
  if (payload.template === "year") return Boolean(payload.stat && payload.stat !== "0");
  if (payload.titles.length > 0) return true;
  if (payload.stat && payload.stat !== "0") return true;
  return false;
}

export function highlightArtworkSrc(payload: HighlightPayload): string | null {
  return payload.titles.find((title) => title.coverSrc)?.coverSrc ?? null;
}

export function highlightPreviewKind(payload: HighlightPayload): PreviewKind {
  if (!highlightHasContent(payload)) return "placeholder";
  if (BRANDED_HIGHLIGHTS.includes(payload.template)) return "branded";
  if (highlightArtworkSrc(payload)) return "artwork";
  return "placeholder";
}

export function highlightPreviewSecondary(payload: HighlightPayload, kind: PreviewKind): string {
  if (!highlightHasContent(payload)) return payload.body;
  if (kind === "placeholder" && payload.titles.length > 0) {
    const count = `${payload.titles.length} ${payload.titles.length === 1 ? "title" : "titles"}`;
    return `${count} · Artwork unavailable`;
  }
  return payload.body;
}

export function highlightPreviewCopy(
  payload: HighlightPayload,
  kind: PreviewKind,
): { stat: string | null; primary: string; secondary: string } {
  if (payload.template === "year") {
    const count = Number(payload.stat ?? "0");
    return {
      stat: payload.stat ?? "0",
      primary: `${workNoun(payload.workType, count, true)} reviewed`,
      secondary: highlightHasContent(payload) ? payload.body : highlightPreviewSecondary(payload, kind),
    };
  }
  if (payload.template === "gap" && payload.stat && payload.statSuffix) {
    return {
      stat: `${payload.stat} ${payload.statSuffix}`,
      primary: payload.headline,
      secondary: "",
    };
  }
  if (payload.template === "spotlight" || payload.template === "exception") {
    const ready = highlightHasContent(payload);
    return {
      stat: null,
      primary:
        payload.template === "spotlight" ? (payload.titles[0]?.title ?? payload.headline) : payload.headline,
      secondary: ready ? "" : highlightPreviewSecondary(payload, kind),
    };
  }
  if (payload.template === "top") {
    return {
      stat: null,
      primary: payload.headline || topHeadline(payload.titles.length, payload.workType),
      secondary: kind === "placeholder" ? highlightPreviewSecondary(payload, kind) : "",
    };
  }
  if (payload.template === "axes") {
    return {
      stat: null,
      primary: payload.headline,
      secondary: highlightHasContent(payload) ? payload.body : highlightPreviewSecondary(payload, kind),
    };
  }
  return {
    stat: payload.stat,
    primary: payload.headline,
    secondary: highlightPreviewSecondary(payload, kind),
  };
}

export function dimensionPosterKind(titles: { coverSrc: string | null }[]): PreviewKind {
  if (titles.length === 0) return "placeholder";
  if (titles.some((title) => title.coverSrc)) return "artwork";
  return "placeholder";
}
