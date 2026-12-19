import { nestShares } from "@/lib/evaluations/nest-geometry";

const SHARES = nestShares();
const CENTER = 50;
const OUTER = 48;

function diamondPoints(radius: number) {
  return `${CENTER},${CENTER - radius} ${CENTER + radius},${CENTER} ${CENTER},${CENTER + radius} ${CENTER - radius},${CENTER}`;
}

function diamondPath(radius: number) {
  const [top, right, bottom, left] = diamondPoints(radius).split(" ");
  return `M${top} L${right} L${bottom} L${left} Z`;
}

export function TasteDiamondMark({ className }: { className?: string }) {
  const hole = OUTER * SHARES.hole;
  const inner = OUTER * SHARES.inner;
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <path fill="currentColor" fillRule="evenodd" d={`${diamondPath(OUTER)} ${diamondPath(hole)}`} />
      <polygon fill="currentColor" points={diamondPoints(inner)} />
    </svg>
  );
}
