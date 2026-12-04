import { DiamondPairArt } from "@/components/evaluations/diamond-pair-art";
import { PolarGraph, type EvaluationField } from "@/components/evaluations/evaluation-graph";
import type { DiamondFill } from "@/lib/evaluations/diamond-reading";

/**
 * Illustrative stage art. Not a published evaluation.
 * Inner diamond is Enjoyment, leaning positive. Outer diamond is Execution, divided.
 */
const ENJOYMENT: DiamondFill = { kind: "field", weights: { positive: 0.62, mixed: 0.28, negative: 0.1 } };
const EXECUTION: DiamondFill = { kind: "field", weights: { positive: 0.22, mixed: 0.48, negative: 0.3 } };

const EXECUTION_BREAKDOWN: EvaluationField = {
  label: "Execution",
  stance: "MIXED",
  axes: [
    { name: "Gameplay", stance: "POSITIVE", mattered: "MATTERS_A_LOT" },
    { name: "Story", stance: "MIXED", mattered: "QUITE_A_BIT" },
    { name: "Music", stance: "POSITIVE", mattered: "MATTERS_A_LOT" },
    { name: "Art direction", stance: "POSITIVE", mattered: "QUITE_A_BIT" },
    { name: "Atmosphere", stance: "MIXED", mattered: "QUITE_A_BIT" },
    { name: "Technical quality", stance: "NEGATIVE", mattered: "A_LITTLE" },
  ],
};

/** Unlabeled diamonds. They sit above Dive Into The Details. */
export function HomeStageDiamonds() {
  return (
    <div className="home-stage-diamonds">
      <svg className="home-stage-outline" viewBox="0 0 200 200" aria-hidden="true">
        <polygon points="100,8 192,100 100,192 8,100" />
        <polygon points="100,40 160,100 100,160 40,100" />
      </svg>
      <div className="home-stage-color">
        <DiamondPairArt outer={EXECUTION} inner={ENJOYMENT} />
      </div>
    </div>
  );
}

/** The review card readers can share. It sits beside Share Your Take. */
export function HomeShareCard() {
  return (
    <div className="home-share-card">
      <img
        src="/home/castlevania-belmonts-curse.jpg"
        alt="A share card for a review of Castlevania: Belmont's Curse."
        width={2160}
        height={2738}
      />
    </div>
  );
}

/** Unlabeled polar breakdown. It sits under Show How You Feel. */
export function HomeStageBreakdown() {
  return (
    <div className="home-stage-breakdown">
      <PolarGraph field={EXECUTION_BREAKDOWN} />
    </div>
  );
}
