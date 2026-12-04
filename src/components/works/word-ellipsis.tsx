"use client";

import { useLayoutEffect, useRef, useState } from "react";

export function ellipsisAtWord(text: string, fits: (value: string) => boolean): string {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (!normalized || fits(normalized)) return normalized;
  const words = normalized.split(" ");
  for (let count = words.length - 1; count >= 1; count -= 1) {
    const candidate = `${words.slice(0, count).join(" ")}...`;
    if (fits(candidate)) return candidate;
  }
  let clipped = words[0];
  while (clipped.length > 1 && !fits(`${clipped}...`)) clipped = clipped.slice(0, -1);
  return `${clipped}...`;
}

export function WordEllipsis({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  const [shown, setShown] = useState(text);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    let measuring = false;
    const fit = () => {
      if (measuring) return;
      measuring = true;
      const previous = el.textContent;
      const fits = (value: string) => {
        el.textContent = value;
        return el.scrollWidth <= el.clientWidth + 1;
      };
      const next = ellipsisAtWord(text, fits);
      el.textContent = previous;
      measuring = false;
      setShown((current) => (current === next ? current : next));
    };

    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
  }, [text]);

  return (
    <h3 ref={ref} className={className} title={text}>
      {shown}
    </h3>
  );
}
