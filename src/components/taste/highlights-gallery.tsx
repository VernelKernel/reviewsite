"use client";

import { useEffect } from "react";
import { TasteChevron } from "./taste-chevron";

const SCROLL_KEY = "frame-highlights-scroll";

export function HighlightsGallery({
  expanded,
  expandHref,
  collapseHref,
  children,
}: {
  expanded: boolean;
  expandHref: string;
  collapseHref: string;
  children: React.ReactNode;
}) {
  useEffect(() => {
    const saved = sessionStorage.getItem(SCROLL_KEY);
    if (!saved) return;
    sessionStorage.removeItem(SCROLL_KEY);
    const top = Number(saved);
    if (Number.isFinite(top)) window.scrollTo(0, top);
  }, []);

  return (
    <>
      <div
        className="snapshot-gallery"
        id="snapshot-gallery"
        onClick={(event) => {
          if ((event.target as HTMLElement).closest("a.snapshot-tile")) {
            sessionStorage.setItem(SCROLL_KEY, String(window.scrollY));
          }
        }}
      >
        {children}
      </div>
      <div className="snapshot-more-wrap">
        <a
          className="snapshot-more"
          href={expanded ? collapseHref : expandHref}
          aria-expanded={expanded}
          aria-controls="snapshot-gallery"
          onClick={() => sessionStorage.setItem(SCROLL_KEY, String(window.scrollY))}
        >
          {expanded ? "Show fewer cards" : "See all cards"}
          <TasteChevron direction={expanded ? "up" : "down"} />
        </a>
      </div>
    </>
  );
}

export function rememberHighlightsScroll() {
  sessionStorage.setItem(SCROLL_KEY, String(window.scrollY));
}
