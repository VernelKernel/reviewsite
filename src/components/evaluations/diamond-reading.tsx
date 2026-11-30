import { DiamondPairArt } from "@/components/evaluations/diamond-pair-art";
import {
  BREAKDOWN_TITLE,
  DIAMOND_LEGEND,
  IMPRESSION_TITLE,
  breakdownFill,
  breakdownReading,
  impressionFill,
  impressionReading,
  type DiamondFill,
} from "@/lib/evaluations/diamond-reading";
import type { RadarAxis, StanceName } from "@/lib/evaluations/radar";

export function DiamondReading({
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
    <section className="panel evaluation-panel diamond-reading" aria-label="Impression and break down">
      <div className="diamond-reading-pairs">
        <DiamondPair
          titleId="overall-impression"
          title={IMPRESSION_TITLE}
          reading={impressionReading(execution, enjoyment)}
          outer={impressionFill(execution)}
          inner={impressionFill(enjoyment)}
        />
        <DiamondPair
          titleId="overall-breakdown"
          title={BREAKDOWN_TITLE}
          reading={breakdownReading(executionAxes, enjoymentAxes)}
          outer={breakdownFill(executionAxes)}
          inner={breakdownFill(enjoymentAxes)}
        />
      </div>
      <ul className="diamond-reading-legend">
        <li>
          <svg className="diamond-key diamond-key-solid" viewBox="0 0 12 12" aria-hidden="true">
            <polygon points="6,0.6 11.4,6 6,11.4 0.6,6" />
          </svg>
          {DIAMOND_LEGEND.enjoyment}
        </li>
        <li>
          <svg className="diamond-key diamond-key-outline" viewBox="0 0 12 12" aria-hidden="true">
            <polygon points="6,1.35 10.65,6 6,10.65 1.35,6" />
          </svg>
          {DIAMOND_LEGEND.execution}
        </li>
      </ul>
    </section>
  );
}

function DiamondPair({
  titleId,
  title,
  reading,
  outer,
  inner,
}: {
  titleId: string;
  title: string;
  reading: string;
  outer: DiamondFill;
  inner: DiamondFill;
}) {
  return (
    <div className="diamond-reading-pair">
      <h2 id={titleId}>{title}</h2>
      <DiamondPairArt outer={outer} inner={inner} />
      <p className="sr-only">{reading}</p>
    </div>
  );
}
