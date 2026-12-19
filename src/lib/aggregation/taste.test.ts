import { describe, expect, it } from "vitest";
import { dimensionMatches, genreAxisCounts, overviewReady, reviewsForCorpus } from "./taste";
import { isStructuredTasteReview, publicTasteReviews, reviewsForView } from "@/lib/taste/eligibility";
import { buildHighlight, highlightIncludesPrivate, publicHighlightPayload } from "@/lib/taste/highlights";
import { savedHighlightPayload } from "@/lib/taste/share";
import type { TasteReview } from "@/lib/taste/types";

function review(overrides: Partial<TasteReview> = {}): TasteReview {
  return {
    id: "r1",
    source: "evaluation",
    visibility: "public",
    workType: "GAME",
    title: "Hades",
    workSlug: "hades",
    genres: ["Action"],
    enjoyment: "POSITIVE",
    execution: "POSITIVE",
    reviewedOn: new Date("2026-04-01"),
    coverSrc: null,
    href: "/games/hades/reviews/mira",
    judgments: [
      {
        dimensionId: "d1",
        slug: "gameplay",
        name: "Gameplay",
        family: "WORK",
        stance: "POSITIVE",
        mattered: "MATTERS_A_LOT",
      },
    ],
    ...overrides,
  };
}

describe("taste eligibility", () => {
  it("counts a review only when both headlines and a judgment are present", () => {
    expect(isStructuredTasteReview({ enjoyment: "POSITIVE", execution: "MIXED", judgments: review().judgments })).toBe(true);
    expect(isStructuredTasteReview({ enjoyment: "POSITIVE", execution: null, judgments: review().judgments })).toBe(false);
    expect(isStructuredTasteReview({ enjoyment: "POSITIVE", execution: "MIXED", judgments: [] })).toBe(false);
  });

  it("keeps private reviews out of the public reading", () => {
    const rows = [review(), review({ id: "draft", visibility: "private", title: "Private draft" })];
    expect(publicTasteReviews(rows).map((row) => row.id)).toEqual(["r1"]);
    expect(reviewsForView(rows, "private")).toHaveLength(2);
    expect(reviewsForView(rows, "public")).toHaveLength(1);
  });
});

describe("overview patterns", () => {
  it("withholds a genre pattern until three comparable reviews", () => {
    const two = [review({ id: "a" }), review({ id: "b" })];
    expect(genreAxisCounts(two)[0]?.ready).toBe(false);
    expect(overviewReady(two)).toBe(false);
    const three = [...two, review({ id: "c" })];
    expect(genreAxisCounts(three)[0]?.ready).toBe(true);
    expect(overviewReady(three)).toBe(true);
  });

  it("counts a dimension from the first review that judged it", () => {
    const rows = [review()];
    const match = dimensionMatches(rows, "gameplay", "MATTERS_A_LOT");
    expect(match.rated).toHaveLength(1);
    expect(match.matching).toHaveLength(1);
  });

  it("keeps games and movies in separate corpora", () => {
    const rows = [review(), review({ id: "m1", workType: "MOVIE", title: "Arrival", genres: ["Drama"] })];
    expect(reviewsForCorpus(rows, "GAME")).toHaveLength(1);
    expect(reviewsForCorpus(rows, "MOVIE")).toHaveLength(1);
  });
});

describe("saved highlights", () => {
  it("omits private titles unless the share included them", () => {
    const rows = [
      review({ id: "pub", title: "Public game" }),
      review({ id: "priv", title: "Private game", visibility: "private" }),
    ];
    const preview = buildHighlight("top", "GAME", rows, {
      period: "all",
      headline: "",
      includeFinding: true,
      pickIds: ["priv", "pub"],
      topSize: 3,
      genre: "",
    });
    expect(highlightIncludesPrivate(preview)).toBe(true);
    expect(savedHighlightPayload(preview, false).titles.map((title) => title.title)).toEqual(["Public game"]);
    expect(savedHighlightPayload(preview, true).titles.map((title) => title.title)).toEqual(["Private game", "Public game"]);
    expect(publicHighlightPayload(preview).titles.every((title) => title.visibility === "public")).toBe(true);
  });
});
