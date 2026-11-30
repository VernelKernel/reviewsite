import { describe, expect, it } from "vitest";
import { nestGeometry } from "./nest-geometry";
import {
  DIAMOND_LEGEND,
  breakdownFill,
  breakdownReading,
  breakdownShares,
  breakDownTitle,
  impressionFill,
  impressionReading,
  judgmentWeight,
  readingFrame,
} from "./diamond-reading";

describe("evaluation diamond reading", () => {
  it("names the charts and the legend in the standing words", () => {
    expect(breakDownTitle("Execution")).toBe("Execution Break Down");
    expect(breakDownTitle("Enjoyment")).toBe("Enjoyment Break Down");
    expect(DIAMOND_LEGEND.enjoyment).toBe("Inner diamond represents Enjoyment");
    expect(DIAMOND_LEGEND.execution).toBe("Outer diamond represents Execution");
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
