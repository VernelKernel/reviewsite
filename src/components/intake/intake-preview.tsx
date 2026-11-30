"use client";

import type { ReactNode } from "react";
import { DiamondReading } from "@/components/evaluations/diamond-reading";
import { EvaluationGraph } from "@/components/evaluations/evaluation-graph";
import { isStance } from "@/components/evaluations/evaluation-preview";
import type { PersonalAxis } from "@/components/intake/personal-shape";

export type IntakeGlanceItem = { value: string; label: string; icon: "gamepad" | "clock" | "replay" | "lock" };

export function IntakePreview({
  title,
  byline,
  enjoyment,
  execution,
  workAxes,
  enjoymentAxes,
  glance,
  alert,
  children,
}: {
  title: string;
  byline: string[];
  enjoyment: string;
  execution: string;
  workAxes: PersonalAxis[];
  enjoymentAxes: PersonalAxis[];
  glance: IntakeGlanceItem[];
  alert?: string | null;
  children?: ReactNode;
}) {
  return (
    <aside className="builder-preview" id="preview" aria-label="Live preview">
      <div className="panel builder-preview-scroll">
        <div>
          <p className="builder-work-title" id="intake-preview-title">
            {title}
          </p>
          {byline.length > 0 ? (
            <p className="evaluation-byline">
              {byline.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </p>
          ) : null}
        </div>
        <DiamondReading
          execution={isStance(execution) ? execution : null}
          enjoyment={isStance(enjoyment) ? enjoyment : null}
          executionAxes={workAxes}
          enjoymentAxes={enjoymentAxes}
        />
        <EvaluationGraph
          fields={[
            { label: "Execution", stance: isStance(execution) ? execution : null, axes: workAxes },
            { label: "Enjoyment", stance: isStance(enjoyment) ? enjoyment : null, axes: enjoymentAxes },
          ]}
        />
        {glance.length > 0 ? (
          <section className="evaluation-panel" aria-labelledby="intake-glance">
            <h2 id="intake-glance">At a glance</h2>
            <ul className="glance-list">
              {glance.map((item) => (
                <li key={item.label}>
                  <i className="flair-icon" data-icon={item.icon} aria-hidden="true" />
                  <strong>{item.value}</strong>
                  <span>{item.label}</span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {alert || children ? (
          <div className="builder-publish">
            {alert ? (
              <p className="form-error" id="chart-requirements" role="alert">
                {alert}
              </p>
            ) : null}
            {children}
          </div>
        ) : null}
      </div>
    </aside>
  );
}
