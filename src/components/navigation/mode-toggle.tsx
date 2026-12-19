"use client";

import { useAppearance } from "./appearance-control";

export function ModeToggle({ mood, mode }: { mood: string; mode: string }) {
  const { currentMood, currentMode, apply } = useAppearance(mood, mode);
  const dark = currentMode === "dark";

  return (
    <button
      className="mode-toggle"
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark mode"
      onClick={() => {
        const moodNow = document.documentElement.dataset.mood ?? currentMood;
        const modeNow = document.documentElement.dataset.mode ?? currentMode;
        apply(moodNow, modeNow === "dark" ? "light" : "dark");
      }}
    >
      <span className="mode-toggle-thumb" aria-hidden="true" />
      <span className="mode-toggle-icon mode-toggle-sun" aria-hidden="true">
        <svg viewBox="0 0 20 20" focusable="false">
          <circle cx="10" cy="10" r="3.15" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path
            d="M10 2.4v1.7M10 15.9v1.7M2.4 10h1.7M15.9 10h1.7M4.55 4.55l1.2 1.2M14.25 14.25l1.2 1.2M15.45 4.55l-1.2 1.2M5.75 14.25l-1.2 1.2"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </span>
      <span className="mode-toggle-icon mode-toggle-moon" aria-hidden="true">
        <svg viewBox="0 0 20 20" focusable="false">
          <path
            d="M12.85 3.35A6.55 6.55 0 1 0 16.7 13.4 5.15 5.15 0 0 1 12.85 3.35Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </button>
  );
}
