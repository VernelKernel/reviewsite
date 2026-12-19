import type { CSSProperties } from "react";
import { DiamondPairArt } from "@/components/evaluations/diamond-pair-art";
import {
  breakdownFill,
  breakdownReading,
  impressionFill,
  impressionReading,
  type DiamondFill,
} from "@/lib/evaluations/diamond-reading";
import { nestShares } from "@/lib/evaluations/nest-geometry";
import type { RadarAxis, StanceName } from "@/lib/evaluations/radar";

const SHARE = nestShares();
const geometry = {
  "--nest-hole": SHARE.hole,
  "--nest-inner": SHARE.inner,
} as CSSProperties;

export const OVERALL_ENJOYMENT_LABEL = "Overall Enjoyment";
export const OVERALL_EXECUTION_LABEL = "Overall Execution";

export function ProfileReviewDiamonds({
  execution,
  enjoyment,
  executionAxes,
  enjoymentAxes,
}: {
  execution: StanceName | null;
  enjoyment: StanceName | null;
  executionAxes: RadarAxis[];
  enjoymentAxes: RadarAxis[];
}) {
  return (
    <div className="profile-review-diamonds">
      <ProfileDiamondPair
        reading={impressionReading(execution, enjoyment)}
        outer={impressionFill(execution)}
        inner={impressionFill(enjoyment)}
      />
      <ProfileDiamondPair
        reading={breakdownReading(executionAxes, enjoymentAxes)}
        outer={breakdownFill(executionAxes)}
        inner={breakdownFill(enjoymentAxes)}
      />
    </div>
  );
}

function ProfileDiamondPair({
  reading,
  outer,
  inner,
}: {
  reading: string;
  outer: DiamondFill;
  inner: DiamondFill;
}) {
  return (
    <div className="profile-review-pair" style={geometry}>
      <DiamondPairArt outer={outer} inner={inner} />
      <div className="nest-targets">
        <DiamondTip className="nest-target nest-target-execution tip" label={OVERALL_EXECUTION_LABEL} />
        <span className="nest-target nest-target-hole" aria-hidden="true" />
        <DiamondTip className="nest-target nest-target-enjoyment tip" label={OVERALL_ENJOYMENT_LABEL} />
      </div>
      <p className="sr-only">{reading}</p>
    </div>
  );
}

function DiamondTip({ className, label }: { className: string; label: string }) {
  return (
    <span className={className} tabIndex={0} role="img" aria-label={label} data-tooltip={label}>
      <span className="nest-target-face" />
    </span>
  );
}
