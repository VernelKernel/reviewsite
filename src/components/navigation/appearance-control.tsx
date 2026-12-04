"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import { themeList } from "@/design-system/themes";
import { saveAppearance } from "@/lib/preferences/actions";

export function useAppearance(mood: string, mode: string) {
  const [currentMood, setCurrentMood] = useState(mood);
  const [currentMode, setCurrentMode] = useState(mode);
  const [, startTransition] = useTransition();

  useEffect(() => {
    function sync() {
      setCurrentMood(document.documentElement.dataset.mood ?? mood);
      setCurrentMode(document.documentElement.dataset.mode ?? mode);
    }
    sync();
    window.addEventListener("frame-appearance", sync);
    return () => window.removeEventListener("frame-appearance", sync);
  }, [mood, mode]);

  function apply(nextMood: string, nextMode: string) {
    document.documentElement.dataset.mood = nextMood;
    document.documentElement.dataset.mode = nextMode;
    localStorage.setItem("frame-mood", nextMood);
    localStorage.setItem("frame-mode", nextMode);
    setCurrentMood(nextMood);
    setCurrentMode(nextMode);
    window.dispatchEvent(new Event("frame-appearance"));
    startTransition(() => {
      void saveAppearance(nextMood, nextMode);
    });
  }

  return { currentMood, currentMode, apply };
}

export function AppearanceControl({ mood, mode }: { mood: string; mode: string }) {
  const { currentMood, currentMode, apply } = useAppearance(mood, mode);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div className="appearance" ref={rootRef}>
      <button
        ref={buttonRef}
        className="btn btn-secondary"
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
      >
        Appearance
      </button>
      {open ? (
        <div className="appearance-panel" id={panelId}>
          <label>
            Mood
            <select value={currentMood} onChange={(event) => apply(event.target.value, currentMode)} aria-label="Visual mood">
              {themeList.map((theme) => (
                <option key={theme.id} value={theme.id}>
                  {theme.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Color
            <select value={currentMode} onChange={(event) => apply(currentMood, event.target.value)} aria-label="Color mode">
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </label>
        </div>
      ) : null}
    </div>
  );
}
