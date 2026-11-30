/**
 * Paired charts read Enjoyment first, on the left, then Execution on the right.
 * Evaluation radars, work-overview shapes, and catalog glance shapes all use this.
 * Do not set the order again on a page.
 */
export const PAIRED_CHART_ORDER = ["Enjoyment", "Execution"] as const;

export type PairedChartName = (typeof PAIRED_CHART_ORDER)[number];

export function pairedChartRank(label: string): number {
  const index = PAIRED_CHART_ORDER.findIndex(
    (name) => label === name || label.startsWith(`${name} `) || label.startsWith(`${name}:`),
  );
  return index === -1 ? PAIRED_CHART_ORDER.length : index;
}

/** Stable. A label that is neither family stays where it was, after the two families. */
export function orderPairedCharts<T extends { label: string }>(charts: readonly T[]): T[] {
  return charts
    .map((chart, index) => ({ chart, index }))
    .sort((left, right) => {
      const rank = pairedChartRank(left.chart.label) - pairedChartRank(right.chart.label);
      return rank === 0 ? left.index - right.index : rank;
    })
    .map((entry) => entry.chart);
}
