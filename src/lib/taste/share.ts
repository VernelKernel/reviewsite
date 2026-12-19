import type { HighlightPayload, HighlightTitle } from "./highlights";

/** A saved card keeps a private title only when the share preview included it. */
export function savedHighlightTitles(preview: HighlightTitle[], includePrivate: boolean): HighlightTitle[] {
  if (includePrivate) return preview;
  return preview.filter((title) => title.visibility === "public");
}

export function savedHighlightPayload(preview: HighlightPayload, includePrivate: boolean): HighlightPayload {
  return {
    ...preview,
    titles: savedHighlightTitles(preview.titles, includePrivate),
  };
}
