import { describe, expect, it } from "vitest";
import type { HighlightPayload } from "./highlights";
import {
  dimensionPosterKind,
  dimensionPreviewPrimary,
  dimensionPreviewSecondary,
  highlightPreviewCopy,
  highlightPreviewKind,
  highlightPreviewSecondary,
} from "./preview";

function payload(overrides: Partial<HighlightPayload> = {}): HighlightPayload {
  return {
    template: "spotlight",
    workType: "GAME",
    period: "all",
    headline: "The game that stayed with me.",
    includeFinding: true,
    finding: "",
    stat: null,
    statSuffix: null,
    body: "No game reviews yet.",
    titles: [],
    enjoymentPositive: null,
    executionPositive: null,
    genreCount: null,
    periodLabel: "All time",
    foot: "0 game reviews",
    genre: "",
    ...overrides,
  };
}

describe("taste preview copy", () => {
  it("uses dimension description as the primary preview line", () => {
    expect(dimensionPreviewPrimary({ name: "Engagement", description: "Did it hold your attention?" })).toBe(
      "Did it hold your attention?",
    );
    expect(dimensionPreviewPrimary({ name: "Acting", description: null })).toBe("Acting");
  });

  it("keeps real counts and distinguishes missing artwork", () => {
    expect(dimensionPreviewSecondary(0, 0, false)).toBe("No ratings yet");
    expect(dimensionPreviewSecondary(0, 4, false)).toBe("No titles at this importance level");
    expect(dimensionPreviewSecondary(3, 8, true)).toBe("3 marked Matters a lot");
    expect(dimensionPreviewSecondary(3, 8, false)).toBe("3 marked Matters a lot · Artwork unavailable");
  });
});

describe("highlight preview kinds", () => {
  it("uses a placeholder when a card has no matching reviews", () => {
    expect(highlightPreviewKind(payload())).toBe("placeholder");
    expect(highlightPreviewSecondary(payload(), "placeholder")).toBe("No game reviews yet.");
  });

  it("keeps Enjoyment vs. Execution branded when reviews exist", () => {
    const axes = payload({
      template: "axes",
      headline: "What I enjoyed.\nWhat impressed me.",
      body: "A look at how I rated 12 games.",
      genreCount: 12,
      enjoymentPositive: 8,
      executionPositive: 7,
      foot: "12 game reviews",
    });
    expect(highlightPreviewKind(axes)).toBe("branded");
  });

  it("uses artwork when a matching title has a cover", () => {
    const spotlight = payload({
      body: "Hades II",
      titles: [{ id: "1", title: "Hades II", href: "/games/hades-ii", coverSrc: "/media/hades-ii.svg", visibility: "public" }],
      foot: "12 game reviews",
    });
    expect(highlightPreviewKind(spotlight)).toBe("artwork");
  });

  it("keeps a placeholder when matching titles lack artwork", () => {
    const spotlight = payload({
      body: "Untitled import",
      titles: [{ id: "1", title: "Untitled import", href: "/review/1", coverSrc: null, visibility: "private" }],
      foot: "1 game review",
    });
    expect(highlightPreviewKind(spotlight)).toBe("placeholder");
    expect(highlightPreviewSecondary(spotlight, "placeholder")).toBe("1 title · Artwork unavailable");
  });

  it("puts the title beside a spotlight cover and the headline beside an exception cover", () => {
    const spotlight = payload({
      body: "Hades II",
      titles: [{ id: "1", title: "Hades II", href: "/games/hades-ii", coverSrc: "/media/hades-ii.svg", visibility: "public" }],
    });
    expect(highlightPreviewCopy(spotlight, "artwork")).toEqual({
      stat: null,
      primary: "Hades II",
      secondary: "",
    });
    const exception = payload({
      template: "exception",
      headline: "One title broke the pattern.",
      titles: [{ id: "2", title: "Celeste", href: "/games/celeste", coverSrc: "/media/celeste.svg", visibility: "public" }],
    });
    expect(highlightPreviewCopy(exception, "artwork").primary).toBe("One title broke the pattern.");
  });

  it("shows the review count on Year in Review and keeps supporting copy", () => {
    const year = payload({
      template: "year",
      headline: "Games reviewed",
      stat: "40",
      body: "Your complete review history.",
      foot: "40 game reviews",
    });
    expect(highlightPreviewCopy(year, "branded")).toEqual({
      stat: "40",
      primary: "Games reviewed",
      secondary: "Your complete review history.",
    });
    const one = payload({
      template: "year",
      workType: "GAME",
      headline: "Game reviewed",
      stat: "1",
      body: "Your gaming year in review.",
      period: "year",
      foot: "1 game review",
    });
    expect(highlightPreviewCopy(one, "branded")).toEqual({
      stat: "1",
      primary: "Game reviewed",
      secondary: "Your gaming year in review.",
    });
  });

  it("uses a natural Enjoyment vs. Execution supporting line", () => {
    const axes = payload({
      template: "axes",
      headline: "What I enjoyed.\nWhat impressed me.",
      body: "A look at how I rated 12 games.",
      genreCount: 12,
      enjoymentPositive: 8,
      executionPositive: 7,
    });
    expect(highlightPreviewCopy(axes, "branded")).toEqual({
      stat: null,
      primary: "What I enjoyed.\nWhat impressed me.",
      secondary: "A look at how I rated 12 games.",
    });
  });

  it("classifies an opened dimension card from its matching titles", () => {
    expect(dimensionPosterKind([])).toBe("placeholder");
    expect(dimensionPosterKind([{ coverSrc: null }])).toBe("placeholder");
    expect(dimensionPosterKind([{ coverSrc: "/media/celeste.svg" }])).toBe("artwork");
  });
});
