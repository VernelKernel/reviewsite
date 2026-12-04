"use client";

import { useEffect } from "react";

export function HeaderSearch() {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "k" || event.altKey || event.shiftKey) return;
      if (!event.ctrlKey && !event.metaKey) return;
      if (document.querySelector("[aria-modal='true']")) return;
      const input = document.getElementById("q");
      if (!(input instanceof HTMLInputElement)) return;
      event.preventDefault();
      input.focus();
      input.select();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <form className="header-search" action="/search" method="get" role="search">
      <label className="sr-only" htmlFor="q">
        Find a game or movie
      </label>
      <svg className="header-search-icon" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
        <circle cx="8.75" cy="8.75" r="5.15" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <path d="M12.7 12.7 16.75 16.75" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
      <input id="q" name="q" type="search" placeholder="Find a game or movie" enterKeyHint="search" aria-keyshortcuts="Control+K" />
      <kbd className="header-search-hint" aria-hidden="true">
        Ctrl K
      </kbd>
    </form>
  );
}
