import { paintFacetRim, paintFacetSheen } from "@/lib/evaluations/facet-depth";
import type { DiamondFill, ReadingFrame } from "@/lib/evaluations/diamond-reading";
import { radarPoint } from "@/lib/evaluations/radar";

export type ReadingPalette = {
  positive: string;
  mixed: string;
  negative: string;
  empty: string;
};

export function readReadingPalette(): ReadingPalette {
  const style = getComputedStyle(document.documentElement);
  const read = (name: string, fallback: string) => style.getPropertyValue(name).trim() || fallback;
  return {
    positive: read("--color-positive", "#1F7A4D"),
    mixed: read("--color-caution", "#9A6700"),
    negative: read("--color-negative", "#B42318"),
    empty: read("--color-border-strong", "#B7BCC3"),
  };
}

/** Stance color underneath, then the same facet wash and rims as the nest. The gutter stays clear. */
export function paintReadingPair(
  ctx: CanvasRenderingContext2D,
  frame: ReadingFrame,
  outer: DiamondFill,
  inner: DiamondFill,
  palette: ReadingPalette,
) {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  paintLayer(ctx, frame, outer, palette, "ring");
  paintLayer(ctx, frame, inner, palette, "inner");
  paintFacetSheen(ctx);
  paintFacetRim(ctx, () => trace(ctx, frame.cx, frame.cy, frame.outerRadius));
  paintFacetRim(ctx, () => trace(ctx, frame.cx, frame.cy, frame.holeRadius));
  paintFacetRim(ctx, () => trace(ctx, frame.cx, frame.cy, frame.innerRadius));
}

function paintLayer(
  ctx: CanvasRenderingContext2D,
  frame: ReadingFrame,
  fill: DiamondFill,
  palette: ReadingPalette,
  layer: "ring" | "inner",
) {
  const radius = layer === "ring" ? frame.outerRadius : frame.innerRadius;
  if (radius < 2) return;
  ctx.save();
  if (layer === "ring") clipRing(ctx, frame);
  else clipDiamond(ctx, frame.cx, frame.cy, frame.innerRadius);
  ctx.fillStyle =
    fill.kind === "empty" ? palette.empty : fill.kind === "solid" ? palette[fill.token] : blend(ctx, frame, radius, fill, palette);
  ctx.fillRect(frame.cx - frame.outerRadius, frame.cy - frame.outerRadius, frame.outerRadius * 2, frame.outerRadius * 2);
  ctx.restore();
}

function blend(
  ctx: CanvasRenderingContext2D,
  frame: ReadingFrame,
  radius: number,
  fill: Extract<DiamondFill, { kind: "blend" }>,
  palette: ReadingPalette,
) {
  const gradient = ctx.createLinearGradient(frame.cx, frame.cy - radius, frame.cx, frame.cy + radius);
  for (const stop of fill.stops) gradient.addColorStop(stop.offset, palette[stop.token]);
  return gradient;
}

function clipRing(ctx: CanvasRenderingContext2D, frame: ReadingFrame) {
  ctx.beginPath();
  addDiamond(ctx, frame.cx, frame.cy, frame.outerRadius);
  addDiamond(ctx, frame.cx, frame.cy, frame.holeRadius);
  ctx.clip("evenodd");
}

function clipDiamond(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number) {
  ctx.beginPath();
  addDiamond(ctx, cx, cy, radius);
  ctx.clip();
}

function trace(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number) {
  ctx.beginPath();
  addDiamond(ctx, cx, cy, radius);
}

function addDiamond(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number) {
  for (let index = 0; index < 4; index += 1) {
    const point = radarPoint(cx, cy, radius, index, 4, 1);
    if (index === 0) ctx.moveTo(point.x, point.y);
    else ctx.lineTo(point.x, point.y);
  }
  ctx.closePath();
}
