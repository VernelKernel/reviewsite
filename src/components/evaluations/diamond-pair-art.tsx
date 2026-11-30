"use client";

import { useLayoutEffect, useRef } from "react";
import { paintReadingPair, readReadingPalette } from "@/components/evaluations/diamond-pair-paint";
import { readingFrame, type DiamondFill } from "@/lib/evaluations/diamond-reading";

export function DiamondPairArt({ outer, inner }: { outer: DiamondFill; inner: DiamondFill }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const signature = `${fillKey(outer)}|${fillKey(inner)}`;

  useLayoutEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    const draw = () => {
      const css = root.clientWidth;
      if (css < 8) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const bitmap = Math.max(1, Math.round(css * dpr));
      if (canvas.width !== bitmap || canvas.height !== bitmap) {
        canvas.width = bitmap;
        canvas.height = bitmap;
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      paintReadingPair(ctx, readingFrame(bitmap, dpr), outer, inner, readReadingPalette());
    };

    draw();
    const observer = new MutationObserver(draw);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mood", "data-mode"] });
    const resize = new ResizeObserver(draw);
    resize.observe(root);
    return () => {
      observer.disconnect();
      resize.disconnect();
    };
  }, [outer, inner, signature]);

  return (
    <div ref={rootRef} className="diamond-pair-art">
      <canvas ref={canvasRef} className="diamond-pair-canvas" aria-hidden="true" />
    </div>
  );
}

function fillKey(fill: DiamondFill): string {
  if (fill.kind === "empty") return "empty";
  if (fill.kind === "solid") return `solid:${fill.token}`;
  return `field:${fill.weights.positive},${fill.weights.mixed},${fill.weights.negative}`;
}
