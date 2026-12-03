import { paintReadingPair, readReadingPalette } from "@/components/evaluations/diamond-pair-paint";
import { nestExportLayout, paintNest, readNestPalette } from "@/components/evaluations/nest-paint";
import { loadCoverArt } from "@/components/works/emblem-export";
import type { Distribution } from "@/lib/aggregation/landscape";
import {
  BREAKDOWN_TITLE,
  DIAMOND_LEGEND,
  IMPRESSION_TITLE,
  readingFrame,
  type DiamondFill,
} from "@/lib/evaluations/diamond-reading";
import { fieldModelFrom, guideRings, paintField } from "@/lib/evaluations/field";
import { radarPoint } from "@/lib/evaluations/radar";
import { shareFileName } from "@/lib/share/targets";

export type ReadingTone = "positive" | "mixed" | "negative" | "divided";

export type ReadingPoint = {
  name: string;
  distance: number;
  t: number;
  divided?: boolean;
  tone: ReadingTone;
};

export type ReadingChart = {
  label: string;
  title: string;
  points: ReadingPoint[];
  /** Vertex dots. The field is drawn either way. */
  showPoints: boolean;
  /** Paint the page's Show points / Hide points chip. A personal review leaves this off. */
  pointToggle: boolean;
};

export type ReadingCardInput = {
  path: string;
  /** File-name segment. Critics and audience stay separate files. */
  population?: string;
  impression: { outer: DiamondFill; inner: DiamondFill };
  breakdown: { outer: DiamondFill; inner: DiamondFill };
  coverSrc?: string | null;
  /** Critic nest in the cover corner. Population cards pass the critic distributions. */
  coverNest?: { execution: Distribution; enjoyment: Distribution } | null;
  title: string;
  /** Shown under the title when a filter changes what the card describes. */
  note?: string | null;
  charts: ReadingChart[];
  /** Population label. A personal review leaves this off. */
  chip?: string | null;
  sample?: string | null;
  glance?: ReadingGlance[];
};

export type ReadingGlance = {
  value: string;
  label: string;
  icon?: string;
};

type Palette = {
  canvas: string;
  surface: string;
  text: string;
  secondary: string;
  muted: string;
  border: string;
  borderStrong: string;
  positive: string;
  caution: string;
  negative: string;
  divided: string;
  stage: string;
  stageEnd: string;
  grid: string;
  label: string;
  body: string;
  display: string;
};

const WIDTH = 1080;
const PAD = 36;
const INNER = WIDTH - PAD * 2;
const SCRATCH_HEIGHT = 2400;

export async function renderReadingCard(input: ReadingCardInput): Promise<File> {
  await document.fonts.ready;
  const palette = readPalette();
  const cover = input.coverSrc ? await loadCoverArt(input.coverSrc).catch(() => null) : null;
  const icons = await loadGlanceIcons(input.glance ?? []);
  const dpr = 2;
  const scratch = document.createElement("canvas");
  scratch.width = WIDTH * dpr;
  scratch.height = SCRATCH_HEIGHT * dpr;
  const ctx = scratch.getContext("2d");
  if (!ctx) throw new Error("Could not prepare the image.");
  ctx.scale(dpr, dpr);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.fillStyle = palette.canvas;
  ctx.fillRect(0, 0, WIDTH, SCRATCH_HEIGHT);

  let y = PAD;
  y = drawIdentity(ctx, palette, input, cover, y) + 20;
  y = drawDiamonds(ctx, palette, input, y) + 20;
  y = drawStage(ctx, palette, input, y) + 20;
  if (input.glance && input.glance.length > 0) y = drawGlance(ctx, palette, input.glance, icons, y) + 20;
  y += PAD - 20;

  const height = Math.ceil(y);
  const out = document.createElement("canvas");
  out.width = WIDTH * dpr;
  out.height = height * dpr;
  const outCtx = out.getContext("2d");
  if (!outCtx) throw new Error("Could not prepare the image.");
  outCtx.drawImage(scratch, 0, 0, WIDTH * dpr, height * dpr, 0, 0, WIDTH * dpr, height * dpr);
  const blob = await new Promise<Blob | null>((resolve) => out.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("Could not prepare the image.");
  return new File([blob], shareFileName(input.path, input.population), { type: "image/png" });
}

function drawDiamonds(ctx: CanvasRenderingContext2D, palette: Palette, input: ReadingCardInput, y: number): number {
  const diamond = 188;
  const legend = legendMetrics(diamond);
  const header = headerMetrics(ctx, palette, diamond);
  const height = 32 + header.block + diamond + 20 + legend.height + 28;
  stageCard(ctx, palette, PAD, y, INNER, height, 18);
  const column = INNER / 2;
  drawPair(ctx, IMPRESSION_TITLE, input.impression, PAD, y + 32, column, diamond, header);
  drawPair(ctx, BREAKDOWN_TITLE, input.breakdown, PAD + column, y + 32, column, diamond, header);
  drawLegend(ctx, palette, PAD, y + height - 22 - legend.height, INNER, legend);
  return y + height;
}

function headerMetrics(ctx: CanvasRenderingContext2D, palette: Palette, diamond: number) {
  const scale = diamond / PAGE_PAIR;
  const size = PAGE_HEADER.size * scale;
  const gap = PAGE_HEADER.gap * scale;
  ctx.font = `650 ${size}px ${palette.display}`;
  ctx.letterSpacing = `${size * 0.08}px`;
  const measured = ctx.measureText("OVERALL IMPRESSION");
  const ascent = measured.actualBoundingBoxAscent || size * 0.75;
  const descent = measured.actualBoundingBoxDescent || 0;
  ctx.letterSpacing = "0px";
  return { size, gap, ascent, descent, block: ascent + descent + gap };
}

function drawPair(
  ctx: CanvasRenderingContext2D,
  title: string,
  fill: { outer: DiamondFill; inner: DiamondFill },
  x: number,
  y: number,
  width: number,
  size: number,
  header: ReturnType<typeof headerMetrics>,
) {
  const palette = readPalette();
  ctx.fillStyle = palette.label;
  ctx.font = `650 ${header.size}px ${palette.display}`;
  ctx.letterSpacing = `${header.size * 0.08}px`;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillText(title.toUpperCase(), x + width / 2, y + header.ascent);
  paintPair(ctx, fill.outer, fill.inner, x + width / 2, y + header.block + size / 2, size);
  ctx.letterSpacing = "0px";
  ctx.textAlign = "left";
}

function paintPair(
  ctx: CanvasRenderingContext2D,
  outer: DiamondFill,
  inner: DiamondFill,
  cx: number,
  cy: number,
  size: number,
) {
  const dpr = 2;
  const bitmap = Math.round(size * dpr);
  const canvas = document.createElement("canvas");
  canvas.width = bitmap;
  canvas.height = bitmap;
  const off = canvas.getContext("2d");
  if (!off) return;
  paintReadingPair(off, readingFrame(bitmap, dpr), outer, inner, readReadingPalette());
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.18)";
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 8;
  ctx.drawImage(canvas, cx - size / 2, cy - size / 2, size, size);
  ctx.restore();
}

/** Review-page legend sizes, at a 16px root, beside a 7.5rem pair. */
const PAGE_PAIR = 120;
/** Review-page heading: 0.75rem type, then a 0.75rem gap, beside that same pair. */
const PAGE_HEADER = { size: 12, gap: 12 };
const PAGE_LEGEND = {
  text: 10,
  outer: 12.8,
  inner: 8.8,
  column: 12.8,
  gap: 6.4,
  rowGap: 8,
  stroke: 1.6,
};

function legendMetrics(pairSize: number) {
  const scale = pairSize / PAGE_PAIR;
  const text = PAGE_LEGEND.text * scale;
  const outer = PAGE_LEGEND.outer * scale;
  const row = Math.max(outer, text * 1.2);
  const rowGap = PAGE_LEGEND.rowGap * scale;
  return {
    text,
    outer,
    inner: PAGE_LEGEND.inner * scale,
    column: PAGE_LEGEND.column * scale,
    gap: PAGE_LEGEND.gap * scale,
    rowGap,
    stroke: PAGE_LEGEND.stroke * scale,
    row,
    height: row * 2 + rowGap,
  };
}

function drawLegend(
  ctx: CanvasRenderingContext2D,
  palette: Palette,
  x: number,
  y: number,
  width: number,
  legend: ReturnType<typeof legendMetrics>,
) {
  const lines = [DIAMOND_LEGEND.enjoyment, DIAMOND_LEGEND.execution];
  ctx.font = `400 ${legend.text}px ${palette.body}`;
  const textWidth = Math.max(...lines.map((line) => ctx.measureText(line).width));
  const block = legend.column + legend.gap + textWidth;
  const left = x + (width - block) / 2;
  const markCx = left + legend.column / 2;
  const step = legend.row + legend.rowGap;
  lines.forEach((line, index) => {
    const cy = y + legend.row / 2 + index * step;
    const pointToPoint = index === 0 ? legend.inner : legend.outer;
    diamondMark(ctx, markCx, cy, pointToPoint / 2, index === 0, palette.label, legend.stroke);
    ctx.fillStyle = palette.label;
    ctx.font = `400 ${legend.text}px ${palette.body}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(line, left + legend.column + legend.gap, cy);
  });
  ctx.textBaseline = "alphabetic";
}

function diamondMark(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  fill: boolean,
  color: string,
  stroke: number,
) {
  ctx.beginPath();
  for (let index = 0; index < 4; index += 1) {
    const point = radarPoint(cx, cy, radius, index, 4, 1);
    if (index === 0) ctx.moveTo(point.x, point.y);
    else ctx.lineTo(point.x, point.y);
  }
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = color;
    ctx.fill();
    return;
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = stroke;
  ctx.stroke();
}

function drawIdentity(
  ctx: CanvasRenderingContext2D,
  palette: Palette,
  input: ReadingCardInput,
  cover: HTMLImageElement | null,
  y: number,
): number {
  const x = PAD;
  const ready = Boolean(cover && cover.naturalWidth >= 2 && cover.naturalHeight >= 2);
  const coverW = ready ? 196 : 0;
  const coverH = ready ? 294 : 0;
  const gutter = ready ? 22 : 0;
  const textX = x + 28 + coverW + gutter;
  const textWidth = Math.max(160, x + INNER - 28 - textX);
  const title = layoutTitle(ctx, input.title, textWidth, palette.display);
  const note = input.note?.trim() ?? "";
  const noteHeight = note ? 26 : 0;
  const textBlock = title.lines.length * title.line + noteHeight;
  const height = Math.max(ready ? 28 + coverH + 28 : 0, 36 + textBlock + 36);
  stageCard(ctx, palette, x, y, INNER, height, 18);
  if (ready && cover) {
    paintCover(ctx, cover, x + 28, y + (height - coverH) / 2, coverW, coverH);
    if (input.coverNest) paintCoverNest(ctx, input.coverNest, x + 28, y + (height - coverH) / 2, coverW, coverH);
  }
  const top = y + (height - textBlock) / 2;
  ctx.fillStyle = palette.label;
  ctx.font = `650 ${title.size}px ${palette.display}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  title.lines.forEach((line, index) => {
    ctx.fillText(line, textX, top + title.line / 2 + index * title.line);
  });
  if (note) {
    ctx.fillStyle = palette.grid;
    ctx.font = `400 16px ${palette.body}`;
    ctx.fillText(fit(ctx, note, textWidth), textX, top + title.lines.length * title.line + 14);
  }
  ctx.textBaseline = "alphabetic";
  return y + height;
}

function paintCover(ctx: CanvasRenderingContext2D, image: HTMLImageElement, x: number, y: number, width: number, height: number) {
  ctx.save();
  roundRect(ctx, x, y, width, height, 8);
  ctx.clip();
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const dw = image.naturalWidth * scale;
  const dh = image.naturalHeight * scale;
  ctx.drawImage(image, x + (width - dw) / 2, y + (height - dh) / 2, dw, dh);
  ctx.restore();
}

function paintCoverNest(
  ctx: CanvasRenderingContext2D,
  nest: { execution: Distribution; enjoyment: Distribution },
  x: number,
  y: number,
  width: number,
  height: number,
) {
  const short = Math.min(width, height);
  const pad = Math.max(2, short * 0.02);
  const mark = short * 0.42 * 0.75 * 0.75;
  const nestScale = mark / nestExportLayout(1).size;
  const { size, frame } = nestExportLayout(nestScale);
  const emblem = document.createElement("canvas");
  emblem.width = size;
  emblem.height = size;
  const off = emblem.getContext("2d");
  if (!off) return;
  paintNest(off, frame, nest.execution, nest.enjoyment, readNestPalette(), false);
  ctx.drawImage(emblem, x + width - pad - mark, y + height - pad - mark, mark, mark);
}

function drawStage(ctx: CanvasRenderingContext2D, palette: Palette, input: ReadingCardInput, y: number): number {
  const charts = input.charts;
  const columns = Math.max(charts.length, 1);
  const colWidth = (INNER - 56) / columns;
  const radius = Math.min(112, colWidth / 2 - 136);
  const head = 52;
  const plot = radius * 2 + 112;
  const hasFoot = Boolean(input.chip || input.sample);
  const foot = hasFoot ? 92 : 28;
  const height = 24 + head + plot + foot;
  const x = PAD;
  stageCard(ctx, palette, x, y, INNER, height, 24);

  charts.forEach((chart, index) => {
    drawChart(ctx, palette, chart, x + 28 + index * colWidth, y + 24, colWidth, head, radius);
  });
  if (charts.length > 1) {
    ctx.save();
    ctx.globalAlpha = 0.45;
    ctx.strokeStyle = palette.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    const mid = x + INNER / 2;
    ctx.moveTo(mid, y + 24);
    ctx.lineTo(mid, y + height - (hasFoot ? foot - 8 : 20));
    ctx.stroke();
    ctx.restore();
  }
  if (hasFoot) drawFoot(ctx, palette, input, x + 28, y + height - 68, INNER - 56);
  return y + height;
}

function drawChart(
  ctx: CanvasRenderingContext2D,
  palette: Palette,
  chart: ReadingChart,
  x: number,
  y: number,
  width: number,
  head: number,
  radius: number,
) {
  const toggle = chart.pointToggle && chart.points.length > 0 ? (chart.showPoints ? "Hide points" : "Show points") : "";
  ctx.font = `620 18px ${palette.body}`;
  const toggleWidth = toggle ? ctx.measureText(toggle).width + 24 : 0;
  const titleRoom = Math.max(72, width - toggleWidth - (toggle ? 28 : 8));
  ctx.font = `650 18px ${palette.body}`;
  ctx.fillStyle = palette.label;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  if (chart.title) ctx.fillText(fit(ctx, chart.title.toUpperCase(), titleRoom), x + 8, y + 18);
  if (toggle) {
    const left = x + width - toggleWidth - 12;
    roundRect(ctx, left, y + 2, toggleWidth, 32, 8);
    ctx.strokeStyle = palette.grid;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = palette.label;
    ctx.font = `620 18px ${palette.body}`;
    ctx.textAlign = "center";
    ctx.fillText(toggle, left + toggleWidth / 2, y + 18);
    ctx.textAlign = "left";
  }

  const cx = x + width / 2;
  const cy = y + head + 56 + radius;
  if (chart.points.length === 0) {
    ctx.fillStyle = palette.grid;
    ctx.font = `400 22px ${palette.body}`;
    ctx.textAlign = "center";
    ctx.fillText("Dimensions not specified.", cx, cy);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    return;
  }

  const closed = chart.points.length >= 3;
  if (closed) {
    const model = fieldModelFrom(chart.points, cx, cy, radius, {
      positive: palette.positive,
      mixed: palette.caution,
      negative: palette.negative,
      divided: palette.divided,
    });
    if (model) paintField(ctx, model);
  }
  ctx.strokeStyle = palette.grid;
  ctx.lineWidth = 1.25;
  for (const ring of guideRings()) {
    ctx.beginPath();
    ctx.arc(cx, cy, radius * ring, 0, Math.PI * 2);
    ctx.stroke();
  }
  chart.points.forEach((_, index) => {
    const end = radarPoint(cx, cy, radius, index, chart.points.length, 1);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(end.x, end.y);
    ctx.stroke();
  });
  if (closed) {
    ctx.beginPath();
    chart.points.forEach((point, index) => {
      const at = radarPoint(cx, cy, radius, index, chart.points.length, point.distance);
      if (index === 0) ctx.moveTo(at.x, at.y);
      else ctx.lineTo(at.x, at.y);
    });
    ctx.closePath();
    ctx.strokeStyle = palette.label;
    ctx.lineWidth = 2;
    ctx.lineJoin = "round";
    ctx.stroke();
  }
  if (chart.showPoints) {
    chart.points.forEach((point, index) => {
      const at = radarPoint(cx, cy, radius, index, chart.points.length, point.distance);
      ctx.beginPath();
      ctx.arc(at.x, at.y, 6, 0, Math.PI * 2);
      ctx.fillStyle = toneColor(point.tone, palette);
      ctx.fill();
      ctx.strokeStyle = palette.label;
      ctx.lineWidth = 2;
      ctx.stroke();
    });
  }
  ctx.fillStyle = palette.label;
  ctx.font = `620 18px ${palette.body}`;
  ctx.textBaseline = "middle";
  const room = Math.max(96, width / 2 - radius - 18);
  chart.points.forEach((point, index) => {
    const at = radarPoint(cx, cy, radius + 34, index, chart.points.length, 1);
    const cos = Math.cos(at.angle);
    ctx.textAlign = cos > 0.35 ? "left" : cos < -0.35 ? "right" : "center";
    const lines = labelLines(ctx, point.name, room);
    const above = Math.sin(at.angle) < -0.2;
    const start = at.y - ((lines.length - 1) * 22) / 2 - (above && lines.length > 1 ? 8 : 0);
    lines.forEach((line, lineIndex) => ctx.fillText(line, at.x, start + lineIndex * 22));
  });
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
}

function drawGlance(
  ctx: CanvasRenderingContext2D,
  palette: Palette,
  items: ReadingGlance[],
  icons: Map<string, HTMLImageElement>,
  y: number,
): number {
  const height = 168;
  card(ctx, palette, PAD, y, INNER, height);
  ctx.fillStyle = palette.muted;
  ctx.font = `650 16px ${palette.body}`;
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("Stats", PAD + 28, y + 36);
  const column = (INNER - 56) / items.length;
  const labelY = y + height - 32;
  items.forEach((item, index) => {
    const left = PAD + 28 + index * column;
    const icon = item.icon ? icons.get(item.icon) : undefined;
    const textX = left + (icon ? 40 : 0);
    const textWidth = Math.max(48, column - (icon ? 48 : 8));
    ctx.font = `650 18px ${palette.body}`;
    const lines = wrapValue(ctx, item.value, textWidth);
    ctx.fillStyle = palette.text;
    ctx.textBaseline = "alphabetic";
    lines.forEach((line, lineIndex) => {
      ctx.fillText(line, textX, labelY - 22 - (lines.length - 1 - lineIndex) * 22);
    });
    ctx.fillStyle = palette.muted;
    ctx.font = `400 16px ${palette.body}`;
    ctx.fillText(fit(ctx, item.label, textWidth), textX, labelY);
    if (icon) {
      const tinted = tintIcon(icon, 28, palette.secondary);
      ctx.drawImage(tinted, left, labelY - 46, 28, 28);
    }
  });
  return y + height;
}

function wrapValue(ctx: CanvasRenderingContext2D, value: string, maxWidth: number): string[] {
  if (ctx.measureText(value).width <= maxWidth) return [value];
  const words = value.split(/\s+/).filter(Boolean);
  for (let split = words.length - 1; split > 0; split -= 1) {
    const head = words.slice(0, split).join(" ");
    const tail = words.slice(split).join(" ");
    if (ctx.measureText(head).width <= maxWidth && ctx.measureText(tail).width <= maxWidth) return [head, tail];
  }
  return [fit(ctx, value, maxWidth)];
}

function drawFoot(
  ctx: CanvasRenderingContext2D,
  palette: Palette,
  input: ReadingCardInput,
  x: number,
  y: number,
  width: number,
) {
  const label = input.chip?.trim() ?? "";
  ctx.font = `650 22px ${palette.body}`;
  const chip = label ? fit(ctx, label, width * 0.46) : "";
  const chipWidth = chip ? Math.max(88, ctx.measureText(chip).width + 36) : 0;
  if (chip) {
    roundRect(ctx, x, y, chipWidth, 44, 10);
    ctx.fillStyle = palette.surface;
    ctx.fill();
    ctx.strokeStyle = palette.borderStrong;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = palette.text;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(chip, x + chipWidth / 2, y + 22);
  }

  const sample = input.sample?.trim() ?? "";
  if (sample) {
    ctx.font = `400 20px ${palette.body}`;
    const room = Math.max(120, width - chipWidth - 16);
    const text = fit(ctx, sample, room - 32);
    const sampleWidth = Math.min(room, ctx.measureText(text).width + 32);
    const left = x + (chipWidth ? chipWidth + 14 : 0);
    roundRect(ctx, left, y, sampleWidth, 44, 10);
    ctx.fillStyle = palette.stageEnd;
    ctx.fill();
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = palette.grid;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = palette.label;
    ctx.textAlign = "center";
    ctx.fillText(text, left + sampleWidth / 2, y + 22);
  }
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
}

function toneColor(tone: ReadingTone, palette: Palette): string {
  if (tone === "positive") return palette.positive;
  if (tone === "negative") return palette.negative;
  if (tone === "mixed") return palette.caution;
  return palette.divided;
}

function card(ctx: CanvasRenderingContext2D, palette: Palette, x: number, y: number, width: number, height: number) {
  roundRect(ctx, x, y, width, height, 18);
  ctx.fillStyle = palette.surface;
  ctx.fill();
  ctx.strokeStyle = palette.border;
  ctx.lineWidth = 1;
  ctx.stroke();
}

/** Same field as the on-page graphs: 165° from chart stage to chart stage end. */
function stageCard(
  ctx: CanvasRenderingContext2D,
  palette: Palette,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  roundRect(ctx, x, y, width, height, radius);
  const radians = (165 * Math.PI) / 180;
  const dx = Math.sin(radians);
  const dy = -Math.cos(radians);
  const cx = x + width / 2;
  const cy = y + height / 2;
  const half = (Math.abs(dx) * width + Math.abs(dy) * height) / 2;
  const fill = ctx.createLinearGradient(cx - dx * half, cy - dy * half, cx + dx * half, cy + dy * half);
  fill.addColorStop(0, palette.stage);
  fill.addColorStop(1, palette.stageEnd);
  ctx.fillStyle = fill;
  ctx.fill();
}

function readPalette(): Palette {
  const style = getComputedStyle(document.documentElement);
  const read = (name: string, fallback: string) => style.getPropertyValue(name).trim() || fallback;
  const heading = document.querySelector("h1");
  return {
    canvas: read("--color-canvas", "#F7F7F5"),
    surface: read("--color-surface", "#FFFFFF"),
    text: read("--color-text-primary", "#17191C"),
    secondary: read("--color-text-secondary", "#34383D"),
    muted: read("--color-text-muted", "#737981"),
    border: read("--color-border", "#D9DCE0"),
    borderStrong: read("--color-border-strong", "#B7BCC3"),
    positive: read("--color-positive", "#1F7A4D"),
    caution: read("--color-caution", "#9A6700"),
    negative: read("--color-negative", "#B42318"),
    divided: read("--color-divided", "#FFF200"),
    stage: read("--color-chart-stage", "#1B3A5C"),
    stageEnd: read("--color-chart-stage-end", "#10243C"),
    grid: read("--color-chart-grid", "#D5DEE6"),
    label: read("--color-chart-label", "#F2F6FA"),
    body: getComputedStyle(document.body).fontFamily || "sans-serif",
    display: heading ? getComputedStyle(heading).fontFamily : getComputedStyle(document.body).fontFamily,
  };
}

function layoutTitle(
  ctx: CanvasRenderingContext2D,
  title: string,
  maxWidth: number,
  family: string,
): { size: number; line: number; lines: string[] } {
  let size = 40;
  const min = 26;
  while (size >= min) {
    ctx.font = `650 ${size}px ${family}`;
    const lines = wrapLines(ctx, title, maxWidth);
    const fits = lines.length <= 3 && lines.every((line) => ctx.measureText(line).width <= maxWidth + 1);
    if (fits) return { size, line: Math.round(size * 1.2), lines };
    size -= 1;
  }
  ctx.font = `650 ${min}px ${family}`;
  const lines = wrapLines(ctx, title, maxWidth).slice(0, 3);
  const last = lines[2];
  if (last && ctx.measureText(last).width > maxWidth) lines[2] = fit(ctx, last, maxWidth);
  return { size: min, line: Math.round(min * 1.2), lines };
}

async function loadGlanceIcons(items: ReadingGlance[]): Promise<Map<string, HTMLImageElement>> {
  const names = [...new Set(items.map((item) => item.icon).filter((icon): icon is string => Boolean(icon)))];
  const loaded = await Promise.all(names.map(async (name) => [name, await loadIcon(`/media/flair-icons/masks/${name}.png`)] as const));
  return new Map(loaded.filter((entry): entry is readonly [string, HTMLImageElement] => entry[1] !== null));
}

function loadIcon(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(image.naturalWidth > 0 ? image : null);
    image.onerror = () => resolve(null);
    image.src = src;
  });
}

function tintIcon(image: HTMLImageElement, size: number, color: string): HTMLCanvasElement {
  const bitmap = size * 2;
  const canvas = document.createElement("canvas");
  canvas.width = bitmap;
  canvas.height = bitmap;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  ctx.drawImage(image, 0, 0, bitmap, bitmap);
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, bitmap, bitmap);
  return canvas;
}

function labelLines(ctx: CanvasRenderingContext2D, name: string, maxWidth: number): string[] {
  if (ctx.measureText(name).width <= maxWidth) return [name];
  if (!name.includes(" ")) return [fit(ctx, name, maxWidth)];
  const words = name.split(" ");
  const midpoint = Math.ceil(words.length / 2);
  return [words.slice(0, midpoint).join(" "), words.slice(midpoint).join(" ")].map((line) => fit(ctx, line, maxWidth));
}

function fit(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let clipped = text;
  while (clipped.length > 1 && ctx.measureText(`${clipped}…`).width > maxWidth) clipped = clipped.slice(0, -1);
  return `${clipped}…`;
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines.length > 0 ? lines : [text];
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}
