import {
  criticCoverage,
  dominantKey,
  pairedDimensions,
  pairedEnjoymentDimensions,
  shapePoints,
  type Distribution,
  type ReviewLandscape,
  type ShapeMode,
  type ShapePoint,
} from "@/lib/aggregation/landscape";
import { orderPairedCharts } from "@/lib/evaluations/chart-order";
import { combinedDistributionFill, distributionFill } from "@/lib/evaluations/diamond-reading";
import { renderReadingCard, type ReadingPoint } from "@/components/evaluations/reading-card";

type Population = "critics" | "audience";

export type LandscapeCardInput = {
  title: string;
  kind: string;
  url: string;
  path: string;
  host: string;
  /** One card describes one population. Critics and audience are separate files. */
  scope: Exclude<ShapeMode, "both">;
  critics: ReviewLandscape;
  audience: ReviewLandscape;
  /** Month span of the evaluations behind the card. */
  period: string | null;
  /** Active filter labels, so the card says which slice it describes. */
  filters: string[];
  /** Tall cover, when the work has one. The header paints it with the critic emblem. */
  coverSrc?: string | null;
  /** Vertex dots for this card's two graphs. Hidden when omitted. */
  showPoints?: Partial<Record<"enjoyment" | "execution", boolean>>;
};

const NAMES: Record<Population, string> = { critics: "Critics", audience: "Audience" };

export async function renderLandscapeCard(input: LandscapeCardInput): Promise<File> {
  const population = input.scope;
  const landscape = population === "critics" ? input.critics : input.audience;
  const enjoymentPoints = shapePoints(pairedEnjoymentDimensions(input.critics, input.audience), population);
  const executionPoints = shapePoints(pairedDimensions(input.critics, input.audience), population);
  const charts = orderPairedCharts([
    {
      label: "Enjoyment",
      title: chartHeading("Enjoyment", landscape.enjoyment),
      points: enjoymentPoints.map(toPoint),
      showPoints: input.showPoints?.enjoyment === true,
      pointToggle: enjoymentPoints.length > 0,
    },
    {
      label: "Execution",
      title: chartHeading("Execution", landscape.execution),
      points: executionPoints.map(toPoint),
      showPoints: input.showPoints?.execution === true,
      pointToggle: executionPoints.length > 0,
    },
  ]);
  const sample =
    population === "critics"
      ? `Based on ${criticCoverage(landscape.coverageCount)}`
      : `Based on ${landscape.sampleSize} ${landscape.sampleSize === 1 ? "review" : "reviews"}`;

  return renderReadingCard({
    path: input.path,
    population,
    impression: {
      outer: distributionFill(landscape.execution),
      inner: distributionFill(landscape.enjoyment),
    },
    breakdown: {
      outer: combinedDistributionFill(landscape.dimensions.map((dimension) => dimension.distribution)),
      inner: combinedDistributionFill(landscape.enjoymentDimensions.map((dimension) => dimension.distribution)),
    },
    coverSrc: input.coverSrc,
    coverNest: { execution: input.critics.execution, enjoyment: input.critics.enjoyment },
    title: input.title,
    note: input.filters.length > 0 ? `Filtered to ${input.filters.join(", ")}` : null,
    charts,
    chip: NAMES[population],
    sample,
  });
}

/** Populations that have published evaluations in the current scope, critics first. */
export function landscapeCardPopulations(
  scope: ShapeMode,
  critics: ReviewLandscape,
  audience: ReviewLandscape,
): Population[] {
  const rows: Population[] = [];
  if (scope !== "audience" && critics.sampleSize > 0) rows.push("critics");
  if (scope !== "critics" && audience.sampleSize > 0) rows.push("audience");
  return rows;
}

export function scopeLabel(scope: ShapeMode): string {
  if (scope === "critics") return "FRAME Critics";
  if (scope === "audience") return "FRAME Audience";
  return "FRAME Community";
}

/** Matches the on-page chart title: the family name, plus the headline stance once four evaluations share one. */
function chartHeading(label: string, distribution: Distribution): string {
  if (distribution.count < 4) return label;
  const dominant = dominantKey(distribution);
  if (!dominant) return label;
  return `${label}: ${dominant.charAt(0).toUpperCase()}${dominant.slice(1)}`;
}

function toPoint(point: ShapePoint): ReadingPoint {
  return {
    name: point.name,
    distance: point.distance,
    t: point.t,
    divided: point.divided,
    tone: point.tone,
  };
}
