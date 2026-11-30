import { describe, expect, it } from "vitest";
import { orderPairedCharts } from "@/lib/evaluations/chart-order";

describe("paired chart order", () => {
  it("puts enjoyment on the left even when execution was passed first", () => {
    expect(orderPairedCharts([{ label: "Execution" }, { label: "Enjoyment" }]).map((chart) => chart.label)).toEqual([
      "Enjoyment",
      "Execution",
    ]);
  });

  it("keeps a titled chart with its family", () => {
    expect(
      orderPairedCharts([{ label: "Execution: Positive" }, { label: "Enjoyment: Mixed" }]).map((chart) => chart.label),
    ).toEqual(["Enjoyment: Mixed", "Execution: Positive"]);
  });
});
