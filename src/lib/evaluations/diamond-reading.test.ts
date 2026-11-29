import { describe, expect, it } from "vitest";
import { nestGeometry } from "./nest-geometry";
import {
  BREAKDOWN_BLEND,
  DIAMOND_LEGEND,
  breakdownFill,
  breakdownReading,
  breakdownStops,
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
    expect(DIAMOND_LEGEND.execution).toBe("Inner diamond represents Execution");
    expect(DIAMOND_LEGEND.enjoyment).toBe("Outer diamond represents Enjoyment");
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

  it("gives bands by weight, positive on top, and blends only neighbors", () => {
    const stops = breakdownStops([
      { stance: "POSITIVE", mattered: "MATTERS_A_LOT" },
      { stance: "NEGATIVE", mattered: "A_LITTLE" },
    ]);
    expect(stops).toEqual([
      { offset: 0, token: "positive" },
      { offset: 0.75, token: "positive" },
      { offset: 0.75, token: "negative" },
      { offset: 1, token: "negative" },
    ]);
  });

  it("blends positive into mixed across the documented band", () => {
    const stops = breakdownStops([
      { stance: "POSITIVE", mattered: "QUITE_A_BIT" },
      { stance: "MIXED", mattered: "QUITE_A_BIT" },
    ]);
    const half = BREAKDOWN_BLEND / 2;
    expect(stops).toEqual([
      { offset: 0, token: "positive" },
      { offset: round(0.5 - half), token: "positive" },
      { offset: round(0.5 + half), token: "mixed" },
      { offset: 1, token: "mixed" },
    ]);
  });

  it("keeps positive, mixed, and negative in that order", () => {
    const stops = breakdownStops([
      { stance: "NEGATIVE" },
      { stance: "POSITIVE" },
      { stance: "MIXED" },
    ]);
    expect(stops?.map((stop) => stop.token)).toEqual(["positive", "positive", "mixed", "mixed", "negative", "negative"]);
    expect(stops?.[0].offset).toBe(0);
    expect(stops?.at(-1)?.offset).toBe(1);
    expect(stops?.map((stop) => stop.offset)).toEqual([...(stops ?? [])].map((stop) => stop.offset).sort((a, b) => a - b));
  });

  it("describes the diamonds without turning the blend into a score", () => {
    expect(impressionReading("POSITIVE", "MIXED")).toBe(
      "Overall Impression. Inner diamond, Execution, Positive. Outer diamond, Enjoyment, Mixed.",
    );
    expect(impressionReading(null, "NEGATIVE")).toContain("Execution, not selected");
    expect(
      breakdownReading(
        [{ name: "Gameplay", stance: "POSITIVE", mattered: "MATTERS_A_LOT" }],
        [],
      ),
    ).toBe(
      "Overall Break Down. Inner diamond, Execution, Gameplay Positive, Matters a lot. Outer diamond, Enjoyment, no dimensions judged.",
    );
  });
});

function round(value: number): number {
  return Math.round(value * 10000) / 10000;
}
