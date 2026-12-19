import { describe, expect, it } from "vitest";
import { axesSupportingCopy, buildHighlight, highlightName, topHeadline, yearSupportingCopy } from "./highlights";
import type { TasteReview } from "./types";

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
    execution: "MIXED",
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

const choices = {
  period: "all" as const,
  headline: "",
  includeFinding: true,
  pickIds: [] as string[],
  topSize: 9,
  genre: "",
};

describe("highlight copy", () => {
  it("pluralizes ranking headlines from the populated count", () => {
    expect(topHeadline(0, "GAME")).toBe("My Top Games");
    expect(topHeadline(1, "GAME")).toBe("My Top Game");
    expect(topHeadline(2, "GAME")).toBe("My Top 2 Games");
    expect(topHeadline(9, "GAME")).toBe("My Top 9 Games");
    expect(topHeadline(21, "MOVIE")).toBe("My Top 21 Movies");
    expect(topHeadline(1, "MOVIE")).toBe("My Top Movie");
  });

  it("labels the history card from the selected period", () => {
    expect(highlightName("year", "GAME", "all")).toBe("Review History");
    expect(highlightName("year", "GAME", "year")).toBe("Year in Review");
    expect(highlightName("top", "MOVIE")).toBe("My Top Movies");
  });

  it("uses reader-facing year and axes supporting copy", () => {
    expect(yearSupportingCopy("year", "GAME")).toBe("Your gaming year in review.");
    expect(yearSupportingCopy("year", "MOVIE")).toBe("Your movie year in review.");
    expect(yearSupportingCopy("all", "GAME")).toBe("Your complete review history.");
    expect(axesSupportingCopy(12, "GAME", "")).toBe("A look at how I rated 12 games.");
    expect(axesSupportingCopy(1, "MOVIE", "")).toBe("A look at how I rated 1 movie.");
    expect(axesSupportingCopy(4, "GAME", "Action")).toBe("A closer look at my Action reviews.");
  });
});

describe("highlight payloads", () => {
  it("counts all-time history from the selected corpus and pluralizes one review", () => {
    const payload = buildHighlight("year", "GAME", [review()], { ...choices, period: "all" }, new Date("2026-12-19"));
    expect(payload.stat).toBe("1");
    expect(payload.headline).toBe("Game reviewed");
    expect(payload.body).toBe("Your complete review history.");
    expect(payload.foot).toBe("1 game review");
  });

  it("does not invent a ranking size larger than the available titles", () => {
    const payload = buildHighlight("top", "GAME", [review()], { ...choices, topSize: 9, pickIds: ["r1"] });
    expect(payload.titles).toHaveLength(1);
    expect(payload.headline).toBe("My Top Game");
  });

  it("keeps Enjoyment vs. Execution on the full selection unless a genre is chosen", () => {
    const rows = [review(), review({ id: "r2", title: "Celeste", genres: ["Platformer"], enjoyment: "MIXED" })];
    const all = buildHighlight("axes", "GAME", rows, choices);
    expect(all.genreCount).toBe(2);
    expect(all.body).toBe("A look at how I rated 2 games.");
    expect(all.headline).toBe("What I enjoyed.\nWhat impressed me.");
    const action = buildHighlight("axes", "GAME", rows, { ...choices, genre: "Action" });
    expect(action.genreCount).toBe(1);
    expect(action.body).toBe("A closer look at my Action reviews.");
    expect(action.enjoymentPositive).toBe(1);
    expect(action.executionPositive).toBe(0);
  });
});
