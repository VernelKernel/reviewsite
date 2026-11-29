import { describe, expect, it } from "vitest";
import {
  chooseAudienceList,
  defaultAudienceExperience,
  experienceBand,
  experiencePill,
  placementSentence,
  splitByExperience,
  toggleAudienceOverall,
} from "./experience";

const nonDemo = "OWNED";

describe("experience classification", () => {
  it.each([
    ["JUST_STARTED", nonDemo, "limited"],
    ["EARLY", nonDemo, "limited"],
    ["DECENT_AMOUNT", nonDemo, "substantial"],
    ["SUBSTANTIAL", nonDemo, "substantial"],
    ["COMPLETED", nonDemo, "substantial"],
    ["ENDGAME", nonDemo, "substantial"],
    ["POST_GAME", nonDemo, "substantial"],
    ["UNKNOWN", nonDemo, "substantial"],
    ["ABANDONED", nonDemo, "substantial"],
    ["NOT_PLAYED", nonDemo, "unassigned"],
    ["DECENT_AMOUNT", "DEMO", "limited"],
    ["COMPLETED", "DEMO", "limited"],
    ["SUBSTANTIAL", "DEMO", "limited"],
    ["NOT_PLAYED", "DEMO", "limited"],
  ] as const)("%s with %s is %s", (completion, ownership, band) => {
    expect(experienceBand({ completion, ownership })).toBe(band);
  });

  it("ignores playtime", () => {
    const started = experienceBand({ completion: "JUST_STARTED", ownership: nonDemo, playtime: "LESS_THAN_ONE_HOUR" });
    const long = experienceBand({ completion: "JUST_STARTED", ownership: nonDemo, playtime: "FIFTY_PLUS_HOURS" });
    const finished = experienceBand({ completion: "COMPLETED", ownership: nonDemo, playtime: "LESS_THAN_ONE_HOUR" });
    expect(started).toBe(long);
    expect(finished).toBe("substantial");
  });

  it("names the banner and the dashboard pill from the same band", () => {
    expect(placementSentence({ completion: "EARLY", ownership: nonDemo })).toBe(
      "Your review will appear under Limited Reviews.",
    );
    expect(experiencePill({ completion: "EARLY", ownership: nonDemo })).toEqual({
      label: "Limited Completion",
      tone: "limited",
    });
    expect(placementSentence({ completion: "COMPLETED", ownership: "DEMO" })).toBe(
      "Your review will appear under Limited Reviews.",
    );
    expect(experiencePill({ completion: "SUBSTANTIAL", ownership: nonDemo })).toEqual({
      label: "Substantial to Completion",
      tone: "substantial",
    });
    expect(placementSentence({ completion: "SUBSTANTIAL", ownership: nonDemo })).toBe(
      "Your review will appear under Substantial to Completion Reviews.",
    );
    expect(placementSentence({ completion: "NOT_PLAYED", ownership: nonDemo })).toBeNull();
    expect(experiencePill({ completion: "NOT_PLAYED", ownership: nonDemo })).toBeNull();
  });
});

describe("audience list independence", () => {
  const reviews = [
    { id: "started", completion: "JUST_STARTED", ownership: nonDemo },
    { id: "early", completion: "EARLY", ownership: nonDemo },
    { id: "demo", completion: "COMPLETED", ownership: "DEMO" },
    { id: "done", completion: "COMPLETED", ownership: nonDemo },
    { id: "substantial", completion: "SUBSTANTIAL", ownership: nonDemo },
    { id: "abandoned", completion: "ABANDONED", ownership: nonDemo },
    { id: "unplayed", completion: "NOT_PLAYED", ownership: nonDemo },
  ];

  it("keeps Not Played out of both bands and puts Demo reviews in limited", () => {
    const split = splitByExperience(reviews);
    expect(split.all.map((review) => review.id)).toEqual(reviews.map((review) => review.id));
    expect(split.limited.map((review) => review.id)).toEqual(["started", "early", "demo"]);
    expect(split.substantial.map((review) => review.id)).toEqual(["done", "substantial", "abandoned"]);
  });

  it("lets the bottom list change without moving Audience overall, and the top toggle resets the list", () => {
    const widened = chooseAudienceList(defaultAudienceExperience, "all");
    expect(widened).toEqual({ overall: "substantial", list: "all" });
    const limited = chooseAudienceList(widened, "limited");
    expect(limited).toEqual({ overall: "substantial", list: "limited" });
    expect(toggleAudienceOverall(limited)).toEqual({ overall: "limited", list: "limited" });
    expect(toggleAudienceOverall({ overall: "limited", list: "all" })).toEqual({
      overall: "substantial",
      list: "substantial",
    });
  });
});
