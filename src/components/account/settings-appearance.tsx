"use client";

import { themeList } from "@/design-system/themes";
import { useAppearance } from "@/components/navigation/appearance-control";
import { PaletteIcon } from "./settings-icons";

export function SettingsAppearance({ mood, mode }: { mood: string; mode: string }) {
  const { currentMood, currentMode, apply } = useAppearance(mood, mode);
  const labelId = "settings-dark-mode";

  return (
    <section className="settings-section" aria-labelledby="appearance-heading">
      <header className="settings-section-head">
        <PaletteIcon />
        <div>
          <h2 id="appearance-heading">Appearance</h2>
          <p className="settings-section-help">Changes apply immediately.</p>
        </div>
      </header>
      <div className="settings-rows">
        <div className="settings-row settings-row-top">
          <div className="settings-row-copy">
            <p className="settings-row-title">Mood</p>
          </div>
          <div className="settings-radios" role="radiogroup" aria-label="Mood">
            {themeList.map((theme) => (
              <label className="settings-radio" key={theme.id}>
                <input
                  type="radio"
                  name="settings-mood"
                  value={theme.id}
                  checked={currentMood === theme.id}
                  onChange={() => apply(theme.id, currentMode)}
                />
                <span>{theme.label}</span>
              </label>
            ))}
          </div>
        </div>
        <div className="settings-row">
          <div className="settings-row-copy" id={labelId}>
            <p className="settings-row-title">Dark mode</p>
          </div>
          <label className="switch">
            <input
              type="checkbox"
              role="switch"
              checked={currentMode === "dark"}
              aria-labelledby={labelId}
              onChange={(event) => apply(currentMood, event.target.checked ? "dark" : "light")}
            />
            <span className="switch-track" />
          </label>
        </div>
      </div>
    </section>
  );
}
