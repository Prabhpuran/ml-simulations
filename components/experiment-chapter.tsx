"use client";

import { useState, type ReactNode } from "react";

type Control = {
  label: string;
  min: number;
  max: number;
  step: number;
  initial: number;
};
export type Experiment = {
  title: string;
  question: string;
  controls: Control[];
  run: (values: number[]) => ReactNode;
  explanation: string;
  challenge: string;
  faq: readonly [string, string];
  action?: { label: string; update: (values: number[]) => number[] };
};
export const slider = (
  label: string,
  min: number,
  max: number,
  initial: number,
  step = 1,
): Control => ({ label, min, max, initial, step });

export function ExperimentChapter({
  number,
  title,
  lessons,
}: {
  number: number;
  title: string;
  lessons: Experiment[];
}) {
  const [index, setIndex] = useState(0);
  const lesson = lessons[index];
  const action = lesson.action;
  const [values, setValues] = useState(() =>
    lesson.controls.map((c) => c.initial),
  );

  function select(next: number) {
    setIndex(next);
    setValues(lessons[next].controls.map((c) => c.initial));
  }

  return (
    <section
      className="learning-section foundations-lab"
      aria-labelledby="experiment-chapter-title"
    >
      <div className="section-label">
        CHAPTER {number} · {lessons.length} INTERACTIVE LESSONS
      </div>
      <h1 id="experiment-chapter-title">{title}</h1>
      <div className="lab-layout">
        <nav className="lesson-nav" aria-label={title + " lessons"}>
          {lessons.map((item, i) => (
            <button
              key={item.title}
              type="button"
              onClick={() => select(i)}
              aria-current={index === i ? "true" : undefined}
            >
              {item.title}
            </button>
          ))}
        </nav>
        <article className="lab-content" key={lesson.title}>
          <h2>{lesson.title}</h2>
          <p className="lab-question">{lesson.question}</p>
          <div className="lab-main">
            <div className="lab-chart">{lesson.run(values)}</div>
            <div className="lab-controls">
              <h3>
                {lesson.controls.length || action
                  ? "Try it yourself"
                  : "Experiment controls"}
              </h3>
              {!lesson.controls.length && !action && (
                <p className="foundation-note">
                  Use the controls in the experiment.
                </p>
              )}
              {lesson.controls.map((c, i) => (
                <label key={c.label} className="lab-slider">
                  <span>
                    {c.label}
                    <output>{values[i]}</output>
                  </span>
                  <input
                    type="range"
                    min={c.min}
                    max={c.max}
                    step={c.step}
                    value={values[i]}
                    onChange={(e) => {
                      const value = Number(e.currentTarget.value);
                      setValues((previous) =>
                        previous.map((x, j) => (j === i ? value : x)),
                      );
                    }}
                  />
                </label>
              ))}
              {action && (
                <button
                  className="lab-reset"
                  type="button"
                  onClick={() => setValues(action.update)}
                >
                  {action.label}
                </button>
              )}
              {lesson.controls.length > 0 && (
                <button
                  className="lab-reset"
                  type="button"
                  onClick={() => select(index)}
                >
                  Reset controls
                </button>
              )}
            </div>
          </div>
          <div className="lab-explain">
            <div>
              <h3>Your challenge</h3>
              <p>{lesson.challenge}</p>
            </div>
          </div>
          <section className="lesson-details">
            <div className="detail-intro">
              <h3>Understanding the concept</h3>
              <p>{lesson.explanation}</p>
            </div>
            <div className="lesson-faq">
              <h3>Frequently asked questions</h3>
              <details>
                <summary>{lesson.faq[0]}</summary>
                <p>{lesson.faq[1]}</p>
              </details>
            </div>
          </section>
        </article>
      </div>
    </section>
  );
}

export const fmt = (x: number) =>
  Number.isFinite(x) ? x.toFixed(2) : "Undefined";
export const span = (n: number) => Array.from({ length: n }, (_, i) => i);
export function seeded(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function Readout({ children }: { children: ReactNode }) {
  return (
    <p className="foundation-result" aria-live="polite">
      {children}
    </p>
  );
}

export function DataTable({
  headers,
  rows,
}: {
  headers: string[];
  rows: ReactNode[][];
}) {
  return (
    <div className="foundation-table-wrap">
      <table className="foundation-table">
        <thead>
          <tr>
            {headers.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) =>
                j === 0 ? (
                  <th key={j} scope="row">
                    {cell}
                  </th>
                ) : (
                  <td key={j}>{cell}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const colors = ["#315d4a", "#c96535", "#486bb3", "#855091", "#647b6c"];
export type Trace = {
  label: string;
  points: [number, number][];
  dots?: boolean;
};
export function Graph({ label, traces }: { label: string; traces: Trace[] }) {
  const points = traces.flatMap((t) => t.points);
  const left = Math.min(...points.map((p) => p[0]));
  const right = Math.max(...points.map((p) => p[0]));
  const low = Math.min(...points.map((p) => p[1]));
  const high = Math.max(...points.map((p) => p[1]));
  const sx = (x: number) => 55 + (455 * (x - left)) / (right - left || 1);
  const sy = (y: number) =>
    high === low ? 120 : 212 - (182 * (y - low)) / (high - low);
  return (
    <>
      <svg
        className="foundation-plot"
        viewBox="0 0 540 250"
        role="img"
        aria-label={label}
      >
        {span(high === low ? 1 : 5).map((i) => {
          const val = low + ((high - low) * i) / 4;
          return (
            <g key={i}>
              <line
                className="grid-line"
                x1="55"
                x2="510"
                y1={sy(val)}
                y2={sy(val)}
              />
              <text className="tick" x="50" y={sy(val) + 4} textAnchor="end">
                {fmt(val)}
              </text>
            </g>
          );
        })}
        {traces.map(({ label, points, dots }, i) => (
          <g key={label} color={colors[i % colors.length]}>
            {points.length > 1 && !dots && (
              <polyline
                points={points.map(([x, y]) => sx(x) + "," + sy(y)).join(" ")}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              />
            )}
            {(dots || points.length === 1) &&
              points.map(([x, y], j) => (
                <circle
                  key={j}
                  cx={sx(x)}
                  cy={sy(y)}
                  r="4"
                  fill="currentColor"
                />
              ))}
          </g>
        ))}
        <text className="tick" x="55" y="235">
          {left}
        </text>
        <text className="tick" x="510" y="235" textAnchor="end">
          {right}
        </text>
      </svg>
      <div className="lab-axis">{label}</div>
      <div className="lab-legend">
        {traces.map((t, i) => (
          <span key={t.label}>
            <i style={{ background: colors[i % colors.length] }} />
            {t.label}
          </span>
        ))}
      </div>
    </>
  );
}
