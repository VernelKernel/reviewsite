import { describe, expect, it } from "vitest";
import { nestGeometry } from "./nest-geometry";
import {
  DIAMOND_LEGEND,
  breakdownFill,
  breakdownReading,
  breakdownShares,
  breakDownTitle,
  combinedDistributionFill,
  distributionFill,
  impressionFill,
  impressionReading,
  judgmentWeight,
  readingFrame,
} from "./diamond-reading";

describe("evaluation diamond reading", () => {
  it("names the charts and the legend in the standing words", () => {
    expect(breakDownTitle("Execution")).toBe("Execution Break Down");
    expect(breakDownTitle("Enjoyment")).toBe("Enjoyment Break Down");
    expect(DIAMOND_LEGEND.enjoyment).toBe("inner diamond — Enjoyment");
    expect(DIAMOND_LEGEND.execution).toBe("outer diamond — Execution");
  });

  it("keeps the nest gutter between the inner and outer diamonds", () => {
    const frame = readingFrame(200, 1);
    const design = nestGeometry(100);
    expect(frame.outerRadius).toBeGreaterThan(frame.holeRadius);
    expect(frame.holeRadius).toBeGreaterThan(frame.innerRadius);
    expect(frame.holeRadius - frame.innerRadius).toBeCloseTo(2 * design.gutter, 5);
  });

  it("weights mattered and treats a missing value as equal", () => {
    expect(judgmentWeight("MATTERS_A_LOT")).toBe(3);
    expect(judgmentWeight("QUITE_A_BIT")).toBe(2);
    expect(judgmentWeight("A_LITTLE")).toBe(1);
    expect(judgmentWeight(null)).toBe(1);
  });

  it("paints a headline as one solid stance color", () => {
    expect(impressionFill("POSITIVE")).toEqual({ kind: "solid", token: "positive" });
    expect(impressionFill("MIXED")).toEqual({ kind: "solid", token: "mixed" });
    expect(impressionFill("NEGATIVE")).toEqual({ kind: "solid", token: "negative" });
    expect(impressionFill(null)).toEqual({ kind: "empty" });
  });

  it("collapses a one-stance breakdown to that solid color", () => {
    expect(
      breakdownFill([
        { stance: "POSITIVE", mattered: "MATTERS_A_LOT" },
        { stance: "POSITIVE", mattered: "A_LITTLE" },
      ]),
    ).toEqual({ kind: "solid", token: "positive" });
    expect(breakdownFill([])).toEqual({ kind: "empty" });
  });

  it("turns mixed stances into the influence shares, weighted by mattered", () => {
    expect(
      breakdownFill([
        { stance: "POSITIVE", mattered: "MATTERS_A_LOT" },
        { stance: "NEGATIVE", mattered: "A_LITTLE" },
      ]),
    ).toEqual({ kind: "field", weights: { positive: 0.75, mixed: 0, negative: 0.25 } });
    expect(
      breakdownShares([
        { stance: "NEGATIVE" },
        { stance: "POSITIVE" },
        { stance: "MIXED" },
      ]),
    ).toEqual({ positive: 1 / 3, mixed: 1 / 3, negative: 1 / 3 });
  });

  it("paints a population distribution as a solid stance, a blend, or empty", () => {
    expect(distributionFill({ positive: 7, mixed: 0, negative: 0, count: 7 })).toEqual({ kind: "solid", token: "positive" });
    expect(distributionFill({ positive: 0, mixed: 0, negative: 4, count: 4 })).toEqual({ kind: "solid", token: "negative" });
    expect(distributionFill({ positive: 3, mixed: 1, negative: 3, count: 7 })).toEqual({
      kind: "field",
      weights: { positive: 3 / 7, mixed: 1 / 7, negative: 3 / 7 },
    });
    expect(distributionFill({ positive: 0, mixed: 0, negative: 0, count: 0 })).toEqual({ kind: "empty" });
    expect(
      combinedDistributionFill([
        { positive: 2, mixed: 0, negative: 0, count: 2 },
        { positive: 0, mixed: 0, negative: 2, count: 2 },
      ]),
    ).toEqual({ kind: "field", weights: { positive: 0.5, mixed: 0, negative: 0.5 } });
    expect(combinedDistributionFill([])).toEqual({ kind: "empty" });
  });

  it("describes the diamonds without turning the blend into a score", () => {
    expect(impressionReading("POSITIVE", "MIXED")).toBe(
      "Overall Impression. Inner diamond, Enjoyment, Mixed. Outer diamond, Execution, Positive.",
    );
    expect(impressionReading(null, "NEGATIVE")).toContain("Execution, not selected");
    expect(
      breakdownReading(
        [{ name: "Gameplay", stance: "POSITIVE", mattered: "MATTERS_A_LOT" }],
        [],
      ),
    ).toBe(
      "Overall Break Down. Inner diamond, Enjoyment, no dimensions judged. Outer diamond, Execution, Gameplay Positive, Matters a lot.",
    );
  });
});
