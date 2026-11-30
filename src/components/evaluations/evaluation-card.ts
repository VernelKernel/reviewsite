import { renderReadingCard, type ReadingGlance, type ReadingPoint } from "@/components/evaluations/reading-card";
import { breakdownFill, impressionFill } from "@/lib/evaluations/diamond-reading";
import { STANCE_T } from "@/lib/evaluations/field";
import { axisDistance, type RadarAxis, type StanceName } from "@/lib/evaluations/radar";

export type EvaluationCardInput = {
  title: string;
  host: string;
  path: string;
  coverSrc?: string | null;
  glance: ReadingGlance[];
  enjoyment: StanceName;
  execution: StanceName;
  axes: RadarAxis[];
  enjoymentAxes: RadarAxis[];
};

export async function renderEvaluationCard(input: EvaluationCardInput): Promise<File> {
  return renderReadingCard({
    path: input.path,
    impression: {
      outer: impressionFill(input.execution),
      inner: impressionFill(input.enjoyment),
    },
    breakdown: {
      outer: breakdownFill(input.axes),
      inner: breakdownFill(input.enjoymentAxes),
    },
    coverSrc: input.coverSrc,
    title: input.title,
    charts: [
      {
        label: "Execution",
        title: "",
        points: input.axes.map(toPoint),
        showPoints: false,
        pointToggle: true,
      },
      {
        label: "Enjoyment",
        title: "",
        points: input.enjoymentAxes.map(toPoint),
        showPoints: false,
        pointToggle: true,
      },
    ],
    glance: input.glance.map((item) => (item.label === "Completion" ? { ...item, value: played(item.value) } : item)),
  });
}

/** Amount completions read as how far the reviewer played. */
function played(value: string): string {
  return value.endsWith("Amount") ? `${value} Played` : value;
}

function toPoint(axis: RadarAxis): ReadingPoint {
  return {
    name: axis.name,
    distance: axisDistance(axis),
    t: STANCE_T[axis.stance],
    tone: axis.stance === "POSITIVE" ? "positive" : axis.stance === "NEGATIVE" ? "negative" : "mixed",
  };
}
