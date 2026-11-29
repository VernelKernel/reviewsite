/**
 * Impression and breakdown diamonds on a published evaluation.
 * The standing rule is docs/evaluation-diamond-reading.md.
 */
import { stanceLabel } from "@/lib/domain/labels";
import { MATTERED_LABEL, type MatteredName } from "@/lib/evaluations/mattered";
import { nestGeometry } from "@/lib/evaluations/nest-geometry";
import type { StanceName } from "@/lib/evaluations/radar";

export const IMPRESSION_TITLE = "Overall Impression";
export const BREAKDOWN_TITLE = "Overall Break Down";
export const BREAK_DOWN_LABEL = "Break Down";

export const DIAMOND_LEGEND = {
  execution: "Inner diamond represents Execution",
  enjoyment: "Outer diamond represents Enjoyment",
} as const;

/** Share of the diamond height used to blend two neighboring stances. */
export const BREAKDOWN_BLEND = 0.08;

export const BREAKDOWN_WEIGHT: Record<MatteredName, number> = {
  A_LITTLE: 1,
  QUITE_A_BIT: 2,
  MATTERS_A_LOT: 3,
};

/** Older judgments have no mattered value. They participate equally. */
export const MISSING_MATTERED_WEIGHT = 1;

const STANCE_ORDER = ["POSITIVE", "MIXED", "NEGATIVE"] as const;

const TOKEN: Record<StanceName, StanceToken> = {
  POSITIVE: "positive",
  MIXED: "mixed",
  NEGATIVE: "negative",
};

export type StanceToken = "positive" | "mixed" | "negative";

export type BlendStop = {
  offset: number;
  token: StanceToken;
};

export type DiamondFill =
  | { kind: "solid"; token: StanceToken }
  | { kind: "blend"; stops: BlendStop[] }
  | { kind: "empty" };

/** Center-to-vertex frame. The gutter matches the nest. The mapping does not. */
export type ReadingFrame = {
  cx: number;
  cy: number;
  outerRadius: number;
  holeRadius: number;
  innerRadius: number;
};

type WeightedJudgment = {
  stance: StanceName;
  mattered?: MatteredName | null;
};

type NamedJudgment = WeightedJudgment & { name: string };

export function breakDownTitle(label: string): string {
  return `${label} ${BREAK_DOWN_LABEL}`;
}

export function judgmentWeight(mattered?: MatteredName | null): number {
  return mattered ? BREAKDOWN_WEIGHT[mattered] : MISSING_MATTERED_WEIGHT;
}

/**
 * Same inset as the nest canvas: pull the outer vertex in by one device pixel,
 * and keep the nest frame and gutter. The hole-to-inner band is the clear gap.
 */
export function readingFrame(bitmap: number, dpr: number): ReadingFrame {
  const design = nestGeometry(bitmap / 2);
  const outerRadius = Math.max(0, design.outerRadius - dpr);
  const holeRadius = Math.max(0, outerRadius - design.frame);
  return {
    cx: bitmap / 2,
    cy: bitmap / 2,
    outerRadius,
    holeRadius,
    innerRadius: Math.max(0, holeRadius - 2 * design.gutter),
  };
}

export function impressionFill(stance: StanceName | null): DiamondFill {
  return stance ? { kind: "solid", token: TOKEN[stance] } : { kind: "empty" };
}

export function breakdownFill(axes: WeightedJudgment[]): DiamondFill {
  const stops = breakdownStops(axes);
  if (!stops) return { kind: "empty" };
  const token = stops[0].token;
  if (stops.every((stop) => stop.token === token)) return { kind: "solid", token };
  return { kind: "blend", stops };
}

export function breakdownStops(axes: WeightedJudgment[]): BlendStop[] | null {
  const mass: Record<StanceName, number> = { POSITIVE: 0, MIXED: 0, NEGATIVE: 0 };
  for (const axis of axes) mass[axis.stance] += judgmentWeight(axis.mattered);
  const total = mass.POSITIVE + mass.MIXED + mass.NEGATIVE;
  if (total <= 0) return null;

  const bands = STANCE_ORDER.filter((stance) => mass[stance] > 0).map((stance) => ({
    token: TOKEN[stance],
    share: mass[stance] / total,
  }));

  if (bands.length === 1) {
    return [
      { offset: 0, token: bands[0].token },
      { offset: 1, token: bands[0].token },
    ];
  }

  const placed: { token: StanceToken; start: number; end: number }[] = [];
  let cursor = 0;
  for (const band of bands) {
    const start = cursor;
    cursor += band.share;
    placed.push({ token: band.token, start, end: cursor });
  }

  const stops: BlendStop[] = [{ offset: 0, token: placed[0].token }];
  for (let index = 0; index < placed.length - 1; index += 1) {
    const band = placed[index];
    const next = placed[index + 1];
    const neighbors = Math.abs(tokenIndex(band.token) - tokenIndex(next.token)) === 1;
    const half = neighbors
      ? Math.min(BREAKDOWN_BLEND / 2, (band.end - band.start) / 2, (next.end - next.start) / 2)
      : 0;
    stops.push({ offset: roundOffset(band.end - half), token: band.token });
    stops.push({ offset: roundOffset(band.end + half), token: next.token });
  }
  stops.push({ offset: 1, token: placed[placed.length - 1].token });

  for (let index = 1; index < stops.length; index += 1) {
    if (stops[index].offset < stops[index - 1].offset) stops[index].offset = stops[index - 1].offset;
  }
  stops[0].offset = 0;
  stops[stops.length - 1].offset = 1;
  return stops;
}

export function impressionReading(execution: StanceName | null, enjoyment: StanceName | null): string {
  return `Overall Impression. Inner diamond, Execution, ${namedStance(execution)}. Outer diamond, Enjoyment, ${namedStance(enjoyment)}.`;
}

export function breakdownReading(executionAxes: NamedJudgment[], enjoymentAxes: NamedJudgment[]): string {
  return `Overall Break Down. Inner diamond, Execution, ${axisPhrase(executionAxes)}. Outer diamond, Enjoyment, ${axisPhrase(enjoymentAxes)}.`;
}

function namedStance(stance: StanceName | null): string {
  return stance ? stanceLabel[stance] : "not selected";
}

function axisPhrase(axes: NamedJudgment[]): string {
  if (axes.length === 0) return "no dimensions judged";
  return axes
    .map((axis) => {
      const stance = stanceLabel[axis.stance] ?? axis.stance;
      return axis.mattered ? `${axis.name} ${stance}, ${MATTERED_LABEL[axis.mattered]}` : `${axis.name} ${stance}`;
    })
    .join("; ");
}

function tokenIndex(token: StanceToken): number {
  return (["positive", "mixed", "negative"] as const).indexOf(token);
}

function roundOffset(value: number): number {
  return Math.round(value * 10000) / 10000;
}
