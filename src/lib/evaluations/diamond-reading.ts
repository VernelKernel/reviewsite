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
  enjoyment: "inner diamond — Enjoyment",
  execution: "outer diamond — Execution",
} as const;

export const BREAKDOWN_WEIGHT: Record<MatteredName, number> = {
  A_LITTLE: 1,
  QUITE_A_BIT: 2,
  MATTERS_A_LOT: 3,
};

/** Older judgments have no mattered value. They participate equally. */
export const MISSING_MATTERED_WEIGHT = 1;

const TOKEN: Record<StanceName, StanceToken> = {
  POSITIVE: "positive",
  MIXED: "mixed",
  NEGATIVE: "negative",
};

export type StanceToken = "positive" | "mixed" | "negative";

/** Share of a breakdown diamond. Sums to 1. Zero means that stance is absent. */
export type FieldShare = {
  positive: number;
  mixed: number;
  negative: number;
};

export type DiamondFill =
  | { kind: "solid"; token: StanceToken }
  | { kind: "field"; weights: FieldShare }
  | { kind: "empty" };

/** Center-to-vertex frame. The gutter matches the nest. Inner is Enjoyment. Outer is Execution. */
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
  const weights = breakdownShares(axes);
  return weights ? fillFromShares(weights) : { kind: "empty" };
}

type CountedShare = { positive: number; mixed: number; negative: number; count: number };

/** Headline distribution for a population share card. One stance stays solid. None is empty. */
export function distributionFill(distribution: CountedShare): DiamondFill {
  if (distribution.count <= 0) return { kind: "empty" };
  return fillFromShares({
    positive: distribution.positive / distribution.count,
    mixed: distribution.mixed / distribution.count,
    negative: distribution.negative / distribution.count,
  });
}

/** Dimension distributions summed into one breakdown diamond. Each judgment counts once. */
export function combinedDistributionFill(distributions: CountedShare[]): DiamondFill {
  const mass: CountedShare = { positive: 0, mixed: 0, negative: 0, count: 0 };
  for (const item of distributions) {
    mass.positive += item.positive;
    mass.mixed += item.mixed;
    mass.negative += item.negative;
    mass.count += item.count;
  }
  return distributionFill(mass);
}

function fillFromShares(weights: FieldShare): DiamondFill {
  const present = (["positive", "mixed", "negative"] as const).filter((token) => weights[token] > 0);
  if (present.length === 0) return { kind: "empty" };
  if (present.length === 1) return { kind: "solid", token: present[0] };
  return { kind: "field", weights };
}

/** Mattered weights of the judged dimensions, normalized. Unjudged dimensions are absent. */
export function breakdownShares(axes: WeightedJudgment[]): FieldShare | null {
  const mass: FieldShare = { positive: 0, mixed: 0, negative: 0 };
  for (const axis of axes) mass[TOKEN[axis.stance]] += judgmentWeight(axis.mattered);
  const total = mass.positive + mass.mixed + mass.negative;
  if (total <= 0) return null;
  return {
    positive: mass.positive / total,
    mixed: mass.mixed / total,
    negative: mass.negative / total,
  };
}

export function impressionReading(execution: StanceName | null, enjoyment: StanceName | null): string {
  return `Overall Impression. Inner diamond, Enjoyment, ${namedStance(enjoyment)}. Outer diamond, Execution, ${namedStance(execution)}.`;
}

export function breakdownReading(executionAxes: NamedJudgment[], enjoymentAxes: NamedJudgment[]): string {
  return `Overall Break Down. Inner diamond, Enjoyment, ${axisPhrase(enjoymentAxes)}. Outer diamond, Execution, ${axisPhrase(executionAxes)}.`;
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

