"use client";
import { useMemo, useState } from "react";
import LessonDetails from "./lesson-details";

type P = { x: number; y: number };
type Line = { name: string; color: string; points: P[]; dots?: boolean };
type Control = {
  label: string;
  min: number;
  max: number;
  step: number;
  initial: number;
};
type Lesson = {
  title: string;
  question: string;
  idea: string;
  challenge: string;
  controls: Control[];
  options?: string[];
  optionLabel?: string;
};
const lessons: Lesson[] = [
  {
    title: "Dataset explorer",
    question: "What do rows and columns tell us?",
    idea: "A row is one example. A column is a feature or a target. Distributions summarize the values in a column, while individual rows preserve the relationships between columns.",
    challenge:
      "Change the feature and row count. How does the mean change when you include more examples?",
    options: ["Study hours", "Attendance (%)", "Exam score"],
    optionLabel: "Column to inspect",
    controls: [
      { label: "Rows included", min: 3, max: 12, step: 1, initial: 8 },
    ],
  },
  {
    title: "Types of data",
    question: "How does the same world become different kinds of inputs?",
    idea: "Numbers, categories, text, images, audio and time series have different structures. A model needs a suitable numerical representation; the examples here are simplified illustrations.",
    challenge:
      "Switch between data types and inspect what one example and its representation look like.",
    options: [
      "Numerical",
      "Categorical",
      "Text",
      "Image",
      "Audio",
      "Time series",
    ],
    optionLabel: "Data type",
    controls: [{ label: "Example", min: 1, max: 3, step: 1, initial: 1 }],
  },
  {
    title: "Features and targets",
    question: "What does a model use, and what does it predict?",
    idea: "Features are available inputs; the target is the value to predict. Including the target among the inputs would reveal the answer and invalidate the task.",
    challenge:
      "Choose a different target and toggle an input. Notice which columns remain available as features.",
    options: ["Exam score", "Study hours", "Attendance (%)"],
    optionLabel: "Target",
    controls: [
      {
        label: "Include second feature (0 = no, 1 = yes)",
        min: 0,
        max: 1,
        step: 1,
        initial: 1,
      },
    ],
  },
  {
    title: "Vectors and matrices",
    question: "How does a matrix transform a point?",
    idea: "A vector is an ordered list of numbers. Multiplying by a matrix transforms it: the columns of the matrix show where the unit basis vectors move.",
    challenge:
      "Change the matrix entries. Can you stretch, reflect, or shear the input vector?",
    controls: [
      { label: "Horizontal scale a", min: -2, max: 2, step: 0.1, initial: 1 },
      { label: "Shear b", min: -2, max: 2, step: 0.1, initial: 0.5 },
      { label: "Vertical scale d", min: -2, max: 2, step: 0.1, initial: 1 },
    ],
  },
  {
    title: "Distances and similarity",
    question: "How do we measure closeness?",
    idea: "Euclidean distance measures a straight line. Manhattan distance adds horizontal and vertical travel. Cosine similarity measures direction, so its value ignores vector length.",
    challenge:
      "Move point B onto the same ray as A, then move it farther away. Which measure stays the same?",
    controls: [
      { label: "Point B: x", min: -3, max: 3, step: 0.1, initial: 2.5 },
      { label: "Point B: y", min: -3, max: 3, step: 0.1, initial: 1 },
    ],
  },
  {
    title: "Functions and transformations",
    question: "How does a function map inputs to outputs?",
    idea: "A function assigns an output to each input. Here, changing the scale and offset changes the height and position of the curve.",
    challenge:
      "Try a negative scale, then adjust the offset. What happens to the same input’s output?",
    controls: [
      { label: "Scale a", min: -3, max: 3, step: 0.1, initial: 1 },
      { label: "Offset b", min: -3, max: 3, step: 0.1, initial: 0 },
      { label: "Input x", min: -2, max: 2, step: 0.1, initial: 1 },
    ],
  },
  {
    title: "Derivatives",
    question: "What does the slope at a single point mean?",
    idea: "The derivative is the instantaneous rate of change. A secant compares two nearby points; as the gap shrinks, its slope approaches the tangent slope for a smooth function.",
    challenge:
      "Move x to the bottom of the curve. Then reduce the gap and compare the secant and tangent slopes.",
    controls: [
      { label: "Input x", min: -2, max: 2, step: 0.1, initial: 1 },
      { label: "Secant gap h", min: 0.05, max: 1.5, step: 0.05, initial: 1 },
    ],
  },
  {
    title: "Partial derivatives and gradients",
    question: "Which direction goes uphill on a surface?",
    idea: "A partial derivative changes one input while holding the other fixed. The gradient collects these partial derivatives and points in the direction of steepest local increase.",
    challenge:
      "Move the point to the center. What happens to both partial derivatives and the gradient?",
    controls: [
      { label: "x", min: -2, max: 2, step: 0.1, initial: 1 },
      { label: "y", min: -2, max: 2, step: 0.1, initial: 1 },
    ],
  },
  {
    title: "Probability distributions",
    question: "How does a distribution describe uncertainty?",
    idea: "A probability distribution describes possible outcomes. Continuous curves show density, whose area is probability; discrete bars show probability for individual outcomes.",
    challenge:
      "Compare a normal curve, a uniform distribution, and a Bernoulli distribution. Change the parameter of each.",
    options: ["Normal", "Uniform", "Bernoulli"],
    optionLabel: "Distribution",
    controls: [{ label: "Parameter", min: 0.1, max: 2, step: 0.1, initial: 1 }],
  },
  {
    title: "Sampling and uncertainty",
    question: "Why do estimates vary between samples?",
    idea: "Every sample is drawn from the same known population in this simulation. The sample mean varies by chance; its standard error describes typical variation, not a guarantee for one sample.",
    challenge:
      "Increase the sample size and change the sample. How do the mean and standard error behave?",
    controls: [
      { label: "Sample size", min: 2, max: 100, step: 1, initial: 10 },
      { label: "Sample sequence", min: 1, max: 30, step: 1, initial: 1 },
    ],
  },
  {
    title: "Correlation and causation",
    question: "Can two variables move together without one causing the other?",
    idea: "Here a hidden common cause affects both X and Y. There is no direct X → Y effect in this data-generating process, even when the observed correlation is strong. Correlation alone cannot establish causation.",
    challenge:
      "Increase the common-cause strength. Watch correlation appear without adding a direct effect.",
    controls: [
      { label: "Common-cause strength", min: 0, max: 2, step: 0.1, initial: 1 },
      { label: "Sample sequence", min: 1, max: 20, step: 1, initial: 1 },
    ],
  },
];
const C = {
  green: "#315d4a",
  orange: "#e28b58",
  blue: "#486bb3",
  purple: "#9a63a4",
  gray: "#91a298",
};
const rows = [
  { hours: 1, attendance: 60, score: 48 },
  { hours: 2, attendance: 75, score: 56 },
  { hours: 3, attendance: 68, score: 58 },
  { hours: 4, attendance: 82, score: 70 },
  { hours: 5, attendance: 85, score: 75 },
  { hours: 2, attendance: 90, score: 63 },
  { hours: 6, attendance: 80, score: 78 },
  { hours: 7, attendance: 95, score: 88 },
  { hours: 3, attendance: 70, score: 60 },
  { hours: 8, attendance: 92, score: 91 },
  { hours: 5, attendance: 78, score: 72 },
  { hours: 9, attendance: 97, score: 96 },
];
const keys = ["hours", "attendance", "score"] as const;
const names = ["Study hours", "Attendance (%)", "Exam score"];
const points = (
  fn: (x: number) => number,
  min: number,
  max: number,
  n = 101,
): P[] =>
  Array.from({ length: n }, (_, i) => {
    const x = min + ((max - min) * i) / (n - 1);
    return { x, y: fn(x) };
  });
const f = (v: number) => (Number.isFinite(v) ? v.toFixed(2) : "undefined");
function random(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return (s + 0.5) / 4294967296;
  };
}
function normal(rand: () => number) {
  return Math.sqrt(-2 * Math.log(rand())) * Math.cos(2 * Math.PI * rand());
}
function pearson(p: P[]) {
  const mx = p.reduce((s, q) => s + q.x, 0) / p.length,
    my = p.reduce((s, q) => s + q.y, 0) / p.length;
  let xy = 0,
    xx = 0,
    yy = 0;
  for (const q of p) {
    xy += (q.x - mx) * (q.y - my);
    xx += (q.x - mx) ** 2;
    yy += (q.y - my) ** 2;
  }
  return xy / Math.sqrt(xx * yy);
}
function Plot({
  lines,
  domain,
  axis,
}: {
  lines: Line[];
  domain: [number, number, number, number];
  axis: string;
}) {
  const [xmin, xmax, ymin, ymax] = domain,
    sx = (x: number) => 50 + ((x - xmin) / (xmax - xmin)) * 480,
    sy = (y: number) => 260 - ((y - ymin) / (ymax - ymin)) * 220;
  return (
    <>
      <svg
        viewBox="0 0 550 300"
        className="foundation-plot"
        role="img"
        aria-label={axis}
      >
        <defs>
          <clipPath id="foundation-clip">
            <rect x="50" y="40" width="480" height="220" />
          </clipPath>
        </defs>
        {Array.from({ length: 5 }, (_, i) => {
          const y = ymin + (i * (ymax - ymin)) / 4;
          return (
            <g key={i}>
              <line
                className="grid-line"
                x1="50"
                x2="530"
                y1={sy(y)}
                y2={sy(y)}
              />
              <text className="tick" x="43" y={sy(y) + 4} textAnchor="end">
                {Number(y.toFixed(2))}
              </text>
            </g>
          );
        })}
        <g clipPath="url(#foundation-clip)">
          {lines.map((line, i) => (
            <g key={i}>
              {line.dots ? (
                line.points.map((p, j) => (
                  <circle
                    key={j}
                    cx={sx(p.x)}
                    cy={sy(p.y)}
                    r="4.5"
                    fill={line.color}
                  />
                ))
              ) : (
                <polyline
                  fill="none"
                  stroke={line.color}
                  strokeWidth="2.5"
                  points={line.points
                    .map((p) => `${sx(p.x)},${sy(p.y)}`)
                    .join(" ")}
                />
              )}
            </g>
          ))}
        </g>
        <text className="tick" x="50" y="282">
          {Number(xmin.toFixed(2))}
        </text>
        <text className="tick" x="530" y="282" textAnchor="end">
          {Number(xmax.toFixed(2))}
        </text>
      </svg>
      <div className="lab-axis">{axis}</div>
      <div className="lab-legend">
        {lines
          .filter((l) => l.name)
          .map((l, i) => (
            <span key={i}>
              <i style={{ background: l.color }} />
              {l.name}
            </span>
          ))}
      </div>
    </>
  );
}
function Table({
  headers,
  values,
}: {
  headers: string[];
  values: (string | number)[][];
}) {
  return (
    <div className="foundation-table-wrap">
      <table className="foundation-table">
        <thead>
          <tr>
            {headers.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {values.map((row, i) => (
            <tr key={i}>
              {row.map((v, j) => (
                <td key={j}>{v}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function Experiment({
  id,
  v,
  option,
}: {
  id: number;
  v: number[];
  option: string;
}) {
  const [a, b, c] = v;
  if (id === 0) {
    const idx = names.indexOf(option),
      col = keys[idx],
      items = rows.slice(0, a),
      avg = items.reduce((s, r) => s + r[col], 0) / items.length;
    return (
      <>
        <Table
          headers={["Example", ...names]}
          values={items.map((r, i) => [i + 1, r.hours, r.attendance, r.score])}
        />
        <p className="foundation-result">
          Mean {option.toLowerCase()}: <strong>{f(avg)}</strong> across {a}{" "}
          examples
        </p>
        <Plot
          lines={[
            {
              name: option,
              color: C.green,
              dots: true,
              points: items.map((r, i) => ({ x: i + 1, y: r[col] })),
            },
          ]}
          domain={[1, 12, 0, idx === 0 ? 10 : 100]}
          axis="Example number vs selected value"
        />
      </>
    );
  }
  if (id === 1) {
    const examples: Record<
      string,
      { samples: string[]; representation: string; detail: string }
    > = {
      Numerical: {
        samples: [
          "Temperature: 22 °C",
          "Temperature: 31 °C",
          "Temperature: 15 °C",
        ],
        representation: "A number, such as 22",
        detail: "Magnitude and differences can carry meaning.",
      },
      Categorical: {
        samples: ["Color: red", "Color: blue", "Color: green"],
        representation: "One-hot example: red → [1, 0, 0]",
        detail:
          "Categories are labels; their order is not automatically meaningful.",
      },
      Text: {
        samples: ["A lovely day", "Machine learning", "Hello world"],
        representation: "A sequence of tokens, e.g. [‘Hello’, ‘world’]",
        detail: "Token IDs depend on the chosen tokenizer.",
      },
      Image: {
        samples: ["A bright pixel", "A dark pixel", "A medium pixel"],
        representation:
          "RGB pixel examples: [255, 255, 255], [0, 0, 0], [128, 128, 128]",
        detail:
          "Images are grids of pixel values, often with red, green and blue channels.",
      },
      Audio: {
        samples: ["A soft sound", "A loud sound", "A sound wave"],
        representation: "A sequence of amplitudes over time",
        detail:
          "Waveforms are sampled repeatedly; amplitude alone is not a full description of sound.",
      },
      "Time series": {
        samples: ["Morning: 18 °C", "Afternoon: 24 °C", "Evening: 20 °C"],
        representation: "[(09:00, 18), (15:00, 24), (21:00, 20)]",
        detail: "Values have a time order and may be irregularly spaced.",
      },
    };
    const e = examples[option];
    const representation =
      option === "Numerical"
        ? `A number: ${[22, 31, 15][a - 1]}`
        : option === "Categorical"
          ? `One-hot example: ${["red → [1, 0, 0]", "blue → [0, 1, 0]", "green → [0, 0, 1]"][a - 1]}`
          : option === "Text"
            ? `Illustrative word split (not a tokenizer): ${["[‘A’, ‘lovely’, ‘day’]", "[‘Machine’, ‘learning’]", "[‘Hello’, ‘world’]"][a - 1]}`
            : option === "Image"
              ? `RGB pixel: ${["[255, 255, 255]", "[0, 0, 0]", "[128, 128, 128]"][a - 1]}`
              : e.representation;
    return (
      <div className="type-display">
        <span className="section-label">ONE EXAMPLE</span>
        <strong>{e.samples[a - 1]}</strong>
        <span className="section-label">POSSIBLE REPRESENTATION</span>
        <p>{representation}</p>
        <p>{e.detail}</p>
        {option === "Audio" && (
          <Plot
            lines={[
              {
                name: "Amplitude",
                color: C.green,
                points: points(
                  (x) => Math.sin(x * 5) * (a === 1 ? 0.25 : a === 2 ? 1 : 0.6),
                  0,
                  6,
                ),
              },
            ]}
            domain={[0, 6, -1.2, 1.2]}
            axis="Time vs amplitude"
          />
        )}
        {option === "Time series" && (
          <Plot
            lines={[
              {
                name: "Temperature",
                color: C.orange,
                points: [
                  { x: 9, y: 18 },
                  { x: 15, y: 24 },
                  { x: 21, y: 20 },
                ],
              },
            ]}
            domain={[9, 21, 15, 27]}
            axis="Hour vs temperature (°C)"
          />
        )}
      </div>
    );
  }
  if (id === 2) {
    const target = names.indexOf(option),
      available = names
        .map((name, i) => ({ name, i }))
        .filter((n) => n.i !== target),
      chosen = available.slice(0, a ? 2 : 1);
    return (
      <>
        <div className="role-summary">
          <div>
            <small>INPUT FEATURES</small>
            <strong>{chosen.map((n) => n.name).join(" + ")}</strong>
          </div>
          <div>
            <small>TARGET TO PREDICT</small>
            <strong>{option}</strong>
          </div>
        </div>
        <Table
          headers={[
            "Example",
            ...chosen.map((n) => n.name),
            `${option} (target)`,
          ]}
          values={rows
            .slice(0, 6)
            .map((r, i) => [
              i + 1,
              ...chosen.map((n) => r[keys[n.i]]),
              r[keys[target]],
            ])}
        />
        <p className="foundation-result">
          The target column is excluded from the inputs.
        </p>
      </>
    );
  }
  if (id === 3) {
    const x = 1,
      y = 1,
      tx = a * x + b * y,
      ty = c * y;
    return (
      <>
        <Plot
          lines={[
            {
              name: "Original vector (1, 1)",
              color: C.gray,
              points: [
                { x: 0, y: 0 },
                { x, y },
              ],
            },
            {
              name: "Transformed vector",
              color: C.orange,
              points: [
                { x: 0, y: 0 },
                { x: tx, y: ty },
              ],
            },
            {
              name: "Transformed x basis",
              color: C.green,
              points: [
                { x: 0, y: 0 },
                { x: a, y: 0 },
              ],
            },
            {
              name: "Transformed y basis",
              color: C.blue,
              points: [
                { x: 0, y: 0 },
                { x: b, y: c },
              ],
            },
          ]}
          domain={[-4, 4, -3, 3]}
          axis="Horizontal component vs vertical component"
        />
        <p className="foundation-result">
          Matrix [[{f(a)}, {f(b)}], [0, {f(c)}]] × (1, 1) ={" "}
          <strong>
            ({f(tx)}, {f(ty)})
          </strong>
        </p>
      </>
    );
  }
  if (id === 4) {
    const x = 1,
      y = 1,
      dx = a - x,
      dy = b - y,
      eu = Math.hypot(dx, dy),
      man = Math.abs(dx) + Math.abs(dy),
      cos = (x * a + y * b) / (Math.hypot(x, y) * Math.hypot(a, b));
    return (
      <>
        <Plot
          lines={[
            {
              name: "Point A (1, 1)",
              color: C.green,
              dots: true,
              points: [{ x, y }],
            },
            {
              name: "Point B",
              color: C.orange,
              dots: true,
              points: [{ x: a, y: b }],
            },
            {
              name: "Straight-line distance",
              color: C.blue,
              points: [
                { x, y },
                { x: a, y: b },
              ],
            },
            {
              name: "Manhattan path",
              color: C.purple,
              points: [
                { x, y },
                { x: a, y },
                { x: a, y: b },
              ],
            },
          ]}
          domain={[-3.5, 3.5, -3.5, 3.5]}
          axis="x vs y"
        />
        <p className="foundation-result">
          Euclidean {f(eu)} · Manhattan {f(man)} · Cosine similarity {f(cos)}
          {!Number.isFinite(cos) ? " (zero vector has no direction)" : ""}
        </p>
      </>
    );
  }
  if (id === 5) {
    const fn = (x: number) => a * x * x + b;
    return (
      <>
        <Plot
          lines={[
            { name: "y = ax² + b", color: C.green, points: points(fn, -2, 2) },
            {
              name: "Selected input",
              color: C.orange,
              dots: true,
              points: [{ x: c, y: fn(c) }],
            },
          ]}
          domain={[-2, 2, -16, 16]}
          axis="Input x vs output y"
        />
        <p className="foundation-result">
          f({f(c)}) = <strong>{f(fn(c))}</strong>
        </p>
      </>
    );
  }
  if (id === 6) {
    const fn = (x: number) => x * x,
      slope = 2 * a,
      sec = (fn(a + b) - fn(a)) / b;
    return (
      <>
        <Plot
          lines={[
            { name: "y = x²", color: C.green, points: points(fn, -2.5, 3.5) },
            {
              name: "Tangent",
              color: C.orange,
              points: points((x) => fn(a) + slope * (x - a), -2.5, 3.5),
            },
            {
              name: "Secant",
              color: C.blue,
              points: points((x) => fn(a) + sec * (x - a), -2.5, 3.5),
            },
            {
              name: "Selected points",
              color: C.purple,
              dots: true,
              points: [
                { x: a, y: fn(a) },
                { x: a + b, y: fn(a + b) },
              ],
            },
          ]}
          domain={[-2.5, 3.5, -1, 13]}
          axis="Input x vs output y"
        />
        <p className="foundation-result">
          Tangent slope: {f(slope)} · Secant slope: {f(sec)}
        </p>
      </>
    );
  }
  if (id === 7) {
    const contours = [0.5, 1, 2, 3, 4].map((r) => ({
      name: "",
      color: C.gray,
      points: points((t) => t, 0, 0, 0),
    }));
    const circles = contours.map((q, i) => ({
      ...q,
      name: i === 0 ? "Equal-height contours" : "",
      points: Array.from({ length: 100 }, (_, j) => ({
        x: Math.sqrt([0.5, 1, 2, 3, 4][i]) * Math.cos((j * Math.PI * 2) / 99),
        y: Math.sqrt([0.5, 1, 2, 3, 4][i]) * Math.sin((j * Math.PI * 2) / 99),
      })),
    }));
    return (
      <>
        <Plot
          lines={[
            ...circles,
            {
              name: "Position",
              color: C.green,
              dots: true,
              points: [{ x: a, y: b }],
            },
            {
              name: "Gradient direction",
              color: C.orange,
              points: [
                { x: a, y: b },
                { x: a + a * 0.5, y: b + b * 0.5 },
              ],
            },
          ]}
          domain={[-3, 3, -3, 3]}
          axis="x vs y; contours of f(x, y) = x² + y²"
        />
        <p className="foundation-result">
          f = {f(a * a + b * b)} · ∂f/∂x = {f(2 * a)} · ∂f/∂y = {f(2 * b)} ·
          Gradient = ({f(2 * a)}, {f(2 * b)})
        </p>
      </>
    );
  }
  if (id === 8) {
    if (option === "Bernoulli") {
      const p = a / 2;
      return (
        <>
          <Plot
            lines={[
              {
                name: "Outcome probabilities",
                color: C.green,
                dots: true,
                points: [
                  { x: 0, y: 1 - p },
                  { x: 1, y: p },
                ],
              },
              {
                name: "P(0)",
                color: C.green,
                points: [
                  { x: 0, y: 0 },
                  { x: 0, y: 1 - p },
                ],
              },
              {
                name: "P(1)",
                color: C.orange,
                points: [
                  { x: 1, y: 0 },
                  { x: 1, y: p },
                ],
              },
            ]}
            domain={[-0.5, 1.5, 0, 1]}
            axis="Outcome vs probability"
          />
          <p className="foundation-result">
            P(1) = {f(p)} · P(0) = {f(1 - p)}
          </p>
        </>
      );
    }
    const fn =
      option === "Normal"
        ? (x: number) =>
            Math.exp((-x * x) / (2 * a * a)) / (a * Math.sqrt(2 * Math.PI))
        : (x: number) => (Math.abs(x) <= a ? 1 / (2 * a) : 0);
    return (
      <>
        <Plot
          lines={[
            { name: option, color: C.green, points: points(fn, -4, 4, 501) },
          ]}
          domain={[
            -4,
            4,
            0,
            Math.max(1.5, option === "Normal" ? 0.42 / a : 0.51 / a),
          ]}
          axis="Outcome vs probability density"
        />
        <p className="foundation-result">
          {option === "Normal"
            ? `Mean 0 · standard deviation ${f(a)}`
            : `Uniform range [−${f(a)}, ${f(a)}]`}{" "}
          · Total area = 1
        </p>
      </>
    );
  }
  if (id === 9) {
    const rand = random(12345 + b * 91),
      sample = Array.from({ length: a }, () => normal(rand)),
      mean = sample.reduce((s, x) => s + x, 0) / a;
    return (
      <>
        <Plot
          lines={[
            {
              name: "Sample values",
              color: C.green,
              dots: true,
              points: sample.map((x, i) => ({ x: i + 1, y: x })),
            },
            {
              name: "Sample mean",
              color: C.orange,
              points: [
                { x: 1, y: mean },
                { x: 100, y: mean },
              ],
            },
            {
              name: "Population mean",
              color: C.blue,
              points: [
                { x: 1, y: 0 },
                { x: 100, y: 0 },
              ],
            },
          ]}
          domain={[1, 100, -4, 4]}
          axis="Observation number vs sampled value"
        />
        <p className="foundation-result">
          Sample mean {f(mean)} · Population mean 0 · Standard error of mean{" "}
          {f(1 / Math.sqrt(a))}
        </p>
        <p className="foundation-note">
          Samples come from a normal population with standard deviation 1.
          Changing the sequence draws a different deterministic sample.
        </p>
      </>
    );
  }
  const rand = random(9283 + b * 123),
    sample = Array.from({ length: 80 }, () => {
      let z = normal(rand),
        ex = normal(rand),
        ey = normal(rand);
      return { x: a * z + ex, y: a * z + ey };
    });
  return (
    <>
      <div
        className="causal-diagram"
        aria-label="A common cause affects X and Y, with no direct X to Y arrow"
      >
        <span>Common cause Z</span>
        <span>↙ &nbsp;&nbsp; ↘</span>
        <span>X &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; Y</span>
      </div>
      <Plot
        lines={[
          { name: "Observations", color: C.green, dots: true, points: sample },
        ]}
        domain={[-7, 7, -7, 7]}
        axis="Observed X vs observed Y"
      />
      <p className="foundation-result">
        Sample correlation: <strong>{f(pearson(sample))}</strong> · Direct X → Y
        effect: 0
      </p>
    </>
  );
}
export default function FoundationsLab() {
  const [selected, setSelected] = useState(0),
    [values, setValues] = useState(lessons[0].controls.map((c) => c.initial)),
    [option, setOption] = useState(lessons[0].options?.[0] || "");
  const lesson = lessons[selected];
  function select(i: number) {
    setSelected(i);
    setValues(lessons[i].controls.map((c) => c.initial));
    setOption(lessons[i].options?.[0] || "");
  }
  const view = useMemo(
    () => <Experiment id={selected} v={values} option={option} />,
    [selected, values, option],
  );
  return (
    <section
      className="learning-section foundations-lab"
      aria-labelledby="foundations-heading"
    >
      <div className="section-label">CHAPTER 01 · 11 INTERACTIVE LESSONS</div>
      <h1 id="foundations-heading">Data &amp; mathematical foundations</h1>
      <p className="lab-intro">
        Explore the building blocks of machine learning. Pick a lesson, change
        the controls, and try its challenge.
      </p>
      <div className="lab-layout">
        <nav className="lesson-nav" aria-label="Foundation lessons">
          {lessons.map((l, i) => (
            <button
              key={l.title}
              type="button"
              onClick={() => select(i)}
              aria-current={selected === i ? "true" : undefined}
            >
              <span>{String(i + 1).padStart(2, "0")}</span>
              {l.title}
            </button>
          ))}
        </nav>
        <article className="lab-content">
          <div className="section-label">
            EXPERIMENT {String(selected + 1).padStart(2, "0")}
          </div>
          <h2>{lesson.title}</h2>
          <p className="lab-question">{lesson.question}</p>
          <div className="lab-main">
            <div className="lab-chart">{view}</div>
            <div className="lab-controls">
              <h3>Try it yourself</h3>
              {lesson.options && (
                <label className="foundation-select">
                  {lesson.optionLabel}
                  <select
                    value={option}
                    onChange={(e) => setOption(e.target.value)}
                  >
                    {lesson.options.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                </label>
              )}
              {lesson.controls.map((control, i) => (
                <label key={control.label} className="lab-slider">
                  <span>
                    {control.label}
                    <output>{values[i]}</output>
                  </span>
                  <input
                    type="range"
                    min={control.min}
                    max={control.max}
                    step={control.step}
                    value={values[i]}
                    onChange={(e) =>
                      setValues((v) =>
                        v.map((x, j) => (j === i ? Number(e.target.value) : x)),
                      )
                    }
                  />
                </label>
              ))}
              <button
                className="lab-reset"
                type="button"
                onClick={() => {
                  setValues(lesson.controls.map((c) => c.initial));
                  setOption(lesson.options?.[0] || "");
                }}
              >
                Reset controls
              </button>
            </div>
          </div>
          <div className="lab-explain">
            <div>
              <h3>The idea</h3>
              <p>{lesson.idea}</p>
            </div>
            <div>
              <h3>Your challenge</h3>
              <p>{lesson.challenge}</p>
            </div>
          </div>
          <LessonDetails chapter="foundations" index={selected} />
        </article>
      </div>
    </section>
  );
}
