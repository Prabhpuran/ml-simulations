"use client";

import { useMemo, useState } from "react";
import LessonDetails from "./lesson-details";
import FitLine from "./fit-line";

type Point = { x: number; y: number };
type Curve = { name: string; color: string; points: Point[]; dots?: boolean };
type Control = {
  label: string;
  min: number;
  max: number;
  step: number;
  initial: number;
  hint?: string;
};
type Lesson = {
  title: string;
  question: string;
  idea: string;
  challenge: string;
  controls: Control[];
};
const lessons: Lesson[] = [
  {
    title: "Loss functions",
    question: "How do we measure a model’s mistakes?",
    idea: "A loss turns each prediction error into a number. Squared error penalizes large mistakes more strongly than absolute error.",
    challenge: "Increase the outlier. Which loss changes more, and why?",
    controls: [
      { label: "Prediction", min: -3, max: 7, step: 0.1, initial: 1 },
      { label: "Outlier value", min: 2, max: 10, step: 0.1, initial: 5 },
    ],
  },
  {
    title: "Gradient descent",
    question: "How can a model find a lower error?",
    idea: "The slope of the loss points uphill. Gradient descent steps in the opposite direction; one step changes the parameter and its loss.",
    challenge:
      "Start on either side of the minimum. Step several times and notice the direction of travel.",
    controls: [
      { label: "Starting parameter", min: -4, max: 6, step: 0.1, initial: -3 },
      { label: "Training steps", min: 0, max: 30, step: 1, initial: 0 },
    ],
  },
  {
    title: "Learning rate",
    question: "How big should each training step be?",
    idea: "A small learning rate makes gradual progress. A rate that is too large can oscillate or diverge, even on a simple loss curve.",
    challenge:
      "Compare 0.1, 0.9, and 1.1. Which settings converge, oscillate, or diverge?",
    controls: [
      {
        label: "Learning rate",
        min: 0.01,
        max: 1.2,
        step: 0.01,
        initial: 0.15,
      },
      { label: "Training steps", min: 0, max: 20, step: 1, initial: 8 },
    ],
  },
  {
    title: "Batch size and noisy gradients",
    question: "Why does the training path sometimes wobble?",
    idea: "Each update uses a sample of the data. Small batches produce noisier gradient estimates; the full batch gives the exact gradient for this dataset.",
    challenge:
      "Compare batch size 1 and 20. Change the sample sequence and compare the paths.",
    controls: [
      { label: "Batch size", min: 1, max: 20, step: 1, initial: 1 },
      { label: "Sample sequence", min: 1, max: 10, step: 1, initial: 1 },
    ],
  },
  {
    title: "Training, validation, and test sets",
    question: "Why do we hold data back?",
    idea: "Fit on training data, choose model complexity using validation data, and use the test set for a final evaluation. Errors are calculated on the colored points.",
    challenge:
      "Increase complexity. Does training error always tell you what happens to the held-out sets?",
    controls: [
      { label: "Model complexity", min: 0, max: 9, step: 1, initial: 1 },
      { label: "Split pattern", min: 1, max: 5, step: 1, initial: 1 },
    ],
  },
  {
    title: "Underfitting and overfitting",
    question: "Can a model fit its training data too well?",
    idea: "A model that is too simple misses structure; one that is too flexible can fit noise. The test data helps reveal the difference.",
    challenge:
      "Move complexity from 0 to 9. Find a setting with low test error, not just low training error.",
    controls: [
      { label: "Model complexity", min: 0, max: 9, step: 1, initial: 1 },
      { label: "Training examples", min: 5, max: 20, step: 1, initial: 10 },
    ],
  },
  {
    title: "Bias–variance tradeoff",
    question: "How much does a model depend on its training sample?",
    idea: "Each line is fitted to a different noisy sample from the same underlying relationship. Simple models can miss the curve; flexible models can vary more across samples.",
    challenge:
      "Compare the spread of the fitted lines at low and high complexity.",
    controls: [
      { label: "Model complexity", min: 0, max: 8, step: 1, initial: 1 },
      { label: "Noise", min: 0, max: 1.5, step: 0.1, initial: 0.6 },
    ],
  },
  {
    title: "Regularization",
    question: "How can we discourage overly complex fits?",
    idea: "Ridge regression adds a penalty for large coefficients. Stronger penalties shrink coefficients and can reduce a flexible model’s sensitivity to noise.",
    challenge:
      "Increase the penalty and watch the fit and coefficient size. Can too much regularization also hurt?",
    controls: [
      { label: "Penalty strength", min: 0, max: 3, step: 0.05, initial: 0 },
      { label: "Model complexity", min: 1, max: 8, step: 1, initial: 7 },
    ],
  },
  {
    title: "Data leakage",
    question:
      "What happens if information from the test set leaks into training?",
    idea: "A memorized test example can appear accurate even though the model has learned nothing that generalizes to a fresh sample. Here leakage explicitly copies test labels into predictions.",
    challenge:
      "Increase leaked test labels. Compare the reported test error with the untouched fresh-set error.",
    controls: [
      { label: "Test labels leaked", min: 0, max: 10, step: 1, initial: 0 },
      { label: "Model complexity", min: 0, max: 6, step: 1, initial: 2 },
    ],
  },
  {
    title: "Learning curves",
    question: "How does adding training data affect generalization?",
    idea: "Each point trains a fresh model on a larger subset. The gap between training and test error can narrow as more examples are added.",
    challenge:
      "Compare a simple and a flexible model. Does adding examples help both equally?",
    controls: [
      { label: "Model complexity", min: 0, max: 8, step: 1, initial: 6 },
      { label: "Noise", min: 0, max: 1.5, step: 0.1, initial: 0.6 },
    ],
  },
  {
    title: "Hyperparameter search",
    question:
      "How do we choose model settings without looking at the test set?",
    idea: "Each point is a candidate regularization strength. Select the lowest validation error, then inspect the held-out test error only after the choice.",
    challenge:
      "Compare the candidate with the smallest training error to the one with the smallest validation error.",
    controls: [
      { label: "Candidate index", min: 0, max: 12, step: 1, initial: 0 },
      { label: "Model complexity", min: 1, max: 8, step: 1, initial: 7 },
    ],
  },
  {
    title: "Cross-validation",
    question: "How sensitive is validation to the chosen split?",
    idea: "Each fold takes a turn as validation data while the remaining folds train the model. The mean summarizes the fold errors; variation shows split sensitivity.",
    challenge:
      "Change the selected fold and number of folds. Which points are held out, and how does the mean error change?",
    controls: [
      { label: "Number of folds", min: 2, max: 6, step: 1, initial: 5 },
      { label: "Selected fold", min: 1, max: 6, step: 1, initial: 1 },
      { label: "Model complexity", min: 0, max: 7, step: 1, initial: 3 },
    ],
  },
];
const green = "#315d4a",
  orange = "#e28b58",
  blue = "#486bb3",
  purple = "#9a63a4",
  gray = "#9aa9a0";
const truth = (x: number) => 1.1 * Math.sin(x * 2.5) + 0.25 * x;
function noise(i: number, seed = 1) {
  return (
    ((Math.sin((i + 1) * 127.1 + seed * 311.7) * 43758.5453) % 1) * 0.5 +
    ((Math.sin((i + 1) * 71.7 + seed * 123.4) * 12345.678) % 1) * 0.5
  );
}
function data(n: number, seed: number, scale = 0.55): Point[] {
  return Array.from({ length: n }, (_, i) => {
    const x = -1.8 + (3.6 * (i + 0.3)) / n;
    return { x, y: truth(x) + noise(i, seed) * scale };
  });
}
function features(x: number, degree: number) {
  return Array.from({ length: degree + 1 }, (_, i) =>
    i === 0 ? 1 : Math.cos((i * Math.PI * (x + 1.8)) / 3.6),
  );
}
function fit(points: Point[], degree: number, lambda = 0.0001) {
  const d = degree + 1,
    A = Array.from({ length: d }, () => Array(d + 1).fill(0));
  for (const p of points) {
    const v = features(p.x, degree);
    for (let i = 0; i < d; i++) {
      A[i][d] += v[i] * p.y;
      for (let j = 0; j < d; j++) A[i][j] += v[i] * v[j];
    }
  }
  for (let i = 1; i < d; i++) A[i][i] += lambda * points.length;
  A[0][0] += 1e-7;
  for (let i = 1; i < d; i++) A[i][i] += 1e-7;
  for (let i = 0; i < d; i++) {
    let pivot = i;
    for (let j = i + 1; j < d; j++)
      if (Math.abs(A[j][i]) > Math.abs(A[pivot][i])) pivot = j;
    [A[i], A[pivot]] = [A[pivot], A[i]];
    const div = A[i][i] || 1e-10;
    for (let j = i; j <= d; j++) A[i][j] /= div;
    for (let k = 0; k < d; k++)
      if (k !== i) {
        const f = A[k][i];
        for (let j = i; j <= d; j++) A[k][j] -= f * A[i][j];
      }
  }
  return A.map((row) => row[d]);
}
function predict(coefs: number[], x: number) {
  return features(x, coefs.length - 1).reduce((s, v, i) => s + v * coefs[i], 0);
}
function mse(points: Point[], fn: (x: number) => number) {
  return points.reduce((s, p) => s + (fn(p.x) - p.y) ** 2, 0) / points.length;
}
function line(
  fn: (x: number) => number,
  min = -1.8,
  max = 1.8,
  n = 100,
): Point[] {
  return Array.from({ length: n }, (_, i) => {
    let x = min + ((max - min) * i) / (n - 1);
    return { x, y: fn(x) };
  });
}
const fmt = (n: number) => (Number.isFinite(n) ? n.toFixed(3) : "—");
function simulation(
  id: number,
  v: number[],
): {
  curves: Curve[];
  metrics: string;
  axes: string;
  domain?: [number, number, number, number];
} {
  const [a, b, c] = v;
  const base = data(30, 3),
    test = data(24, 19),
    fresh = data(24, 30);
  const degree = Math.round(a);
  const model = (pts: Point[], d: number, l = 0.0001) => {
    const co = fit(pts, d, l);
    return (x: number) => predict(co, x);
  };
  if (id === 0) {
    const values = [-1, 0, 1, 2, b],
      x = a;
    let abs = values.reduce((s, y) => s + Math.abs(x - y), 0) / values.length,
      sq = values.reduce((s, y) => s + (x - y) ** 2, 0) / values.length;
    return {
      curves: [
        {
          name: "Absolute error",
          color: green,
          points: line(
            (z) => values.reduce((s, y) => s + Math.abs(z - y), 0) / 5,
            -3,
            10,
          ),
        },
        {
          name: "Squared error",
          color: orange,
          points: line(
            (z) => values.reduce((s, y) => s + (z - y) ** 2, 0) / 5,
            -3,
            10,
          ),
        },
        {
          name: "Current prediction",
          color: blue,
          dots: true,
          points: [
            { x, y: abs },
            { x, y: sq },
          ],
        },
      ],
      metrics: `Mean absolute error ${fmt(abs)} · Mean squared error ${fmt(sq)}`,
      axes: "Prediction vs mean loss",
      domain: [-3, 10, 0, 55],
    };
  }
  if (id === 1 || id === 2) {
    const lr = id === 1 ? 0.16 : a,
      count = Math.round(b),
      start = id === 1 ? a : -3;
    let x = start;
    const pts = [{ x: 0, y: x }];
    for (let i = 1; i <= count; i++) {
      x = x - lr * 2 * (x - 1);
      pts.push({ x: i, y: x });
    }
    if (id === 1) {
      let steps: Point[] = [];
      x = start;
      for (let i = 0; i <= count; i++) {
        steps.push({ x, y: (x - 1) ** 2 });
        x -= lr * 2 * (x - 1);
      }
      return {
        curves: [
          {
            name: "Loss",
            color: green,
            points: line((z) => (z - 1) ** 2, -4, 6),
          },
          { name: "Training path", color: orange, points: steps, dots: true },
        ],
        metrics: `Current parameter ${fmt(steps.at(-1)!.x)} · Loss ${fmt(steps.at(-1)!.y)}`,
        axes: "Parameter vs squared loss",
        domain: [-4, 6, 0, 25],
      };
    }
    return {
      curves: [
        { name: "Parameter", color: orange, points: pts, dots: true },
        {
          name: "Optimum",
          color: green,
          points: [
            { x: 0, y: 1 },
            { x: 20, y: 1 },
          ],
        },
      ],
      metrics: `Parameter after ${count} steps: ${fmt(x)} · Loss ${fmt((x - 1) ** 2)}`,
      axes: "Training step vs parameter",
      domain: [0, 20, -12, 12],
    };
  }
  if (id === 3) {
    let x = -2;
    const paths: Point[] = [{ x: 0, y: x }],
      full: Point[] = [{ x: 0, y: x }];
    let z = -2;
    for (let i = 1; i <= 40; i++) {
      let grad = 0;
      for (let j = 0; j < a; j++) {
        let sample = (i * 13 + j * 7 + Math.round(b) * 3) % 20;
        grad += (2 * (x - (1 + noise(sample, 7) * 1.5))) / a;
      }
      x -= 0.12 * grad;
      z -=
        0.12 *
        2 *
        (z -
          Array.from({ length: 20 }, (_, k) => 1 + noise(k, 7) * 1.5).reduce(
            (s, t) => s + t,
            0,
          ) /
            20);
      paths.push({ x: i, y: x });
      full.push({ x: i, y: z });
    }
    return {
      curves: [
        { name: "Selected batch", color: orange, points: paths },
        { name: "Full batch", color: green, points: full },
      ],
      metrics: `Final parameter ${fmt(x)} · ${a} of 20 examples per update`,
      axes: "Training step vs parameter",
      domain: [0, 40, -2.5, 2.5],
    };
  }
  if (id === 6) {
    const d = degree;
    const curves: Curve[] = Array.from({ length: 8 }, (_, i) => ({
      name: i === 0 ? "Sample fits" : "",
      color: orange,
      points: line(model(data(14, i + 1, b), d, 0.0001)),
    }));
    curves.push({
      name: "True relationship",
      color: green,
      points: line(truth),
    });
    return {
      curves,
      metrics: `8 independent datasets · complexity ${d}`,
      axes: "Input vs prediction",
      domain: [-1.8, 1.8, -3, 3],
    };
  }
  if (id === 9) {
    let tr: Point[] = [],
      te: Point[] = [];
    const orderedTraining = data(30, 3, b);
    const sampleOrder = Array.from(
      { length: 30 },
      (_, i) => orderedTraining[(i * 13) % 30],
    );
    for (let n = 6; n <= 30; n += 2) {
      const train = sampleOrder.slice(0, n),
        f = model(train, degree, 0.001);
      tr.push({ x: n, y: mse(train, f) });
      te.push({ x: n, y: mse(data(40, 19, b), f) });
    }
    return {
      curves: [
        { name: "Training error", color: green, points: tr, dots: true },
        { name: "Test error", color: orange, points: te, dots: true },
      ],
      metrics: `At 30 examples: training ${fmt(tr.at(-1)!.y)} · test ${fmt(te.at(-1)!.y)}`,
      axes: "Training examples vs mean squared error",
      domain: [
        6,
        30,
        0,
        Math.max(1, ...tr.map((p) => p.y), ...te.map((p) => p.y)) * 1.1,
      ],
    };
  }
  if (id === 10) {
    let tr: Point[] = [],
      val: Point[] = [],
      ts: Point[] = [];
    const train = base.slice(0, 20),
      valid = data(24, 9),
      d = Math.round(b);
    for (let i = 0; i <= 12; i++) {
      let lam = i === 0 ? 0 : Math.pow(10, -4 + i * 0.4);
      let f = model(train, d, lam);
      tr.push({ x: i, y: mse(train, f) });
      val.push({ x: i, y: mse(valid, f) });
      ts.push({ x: i, y: mse(test, f) });
    }
    const k = Math.round(a),
      best = val.reduce((p, q) => (q.y < p.y ? q : p));
    return {
      curves: [
        { name: "Training", color: green, points: tr, dots: true },
        { name: "Validation", color: orange, points: val, dots: true },
        {
          name: "Selected validation",
          color: blue,
          points: [val[k]],
          dots: true,
        },
      ],
      metrics: `Candidate ${k}: validation ${fmt(val[k].y)}, test ${fmt(ts[k].y)} · Best validation: candidate ${best.x}`,
      axes: "Candidate index vs mean squared error",
      domain: [
        0,
        12,
        0,
        Math.max(1, Math.min(5, Math.max(...val.map((p) => p.y)) * 1.1)),
      ],
    };
  }
  if (id === 11) {
    const folds = Math.round(a),
      selected = Math.min(Math.round(b), folds) - 1,
      d = Math.round(c);
    let errs: number[] = [];
    for (let k = 0; k < folds; k++) {
      let train = base.filter((_, i) => i % folds !== k),
        val = base.filter((_, i) => i % folds === k);
      errs.push(mse(val, model(train, d, 0.001)));
    }
    let tr = base.filter((_, i) => i % folds !== selected),
      val = base.filter((_, i) => i % folds === selected);
    const f = model(tr, d, 0.001);
    return {
      curves: [
        { name: "Training points", color: green, points: tr, dots: true },
        { name: "Validation fold", color: orange, points: val, dots: true },
        { name: "Model", color: blue, points: line(f) },
      ],
      metrics: `Fold ${selected + 1} error ${fmt(errs[selected])} · Mean across ${folds} folds ${fmt(errs.reduce((s, e) => s + e, 0) / folds)}`,
      axes: "Input vs target",
      domain: [-1.8, 1.8, -3, 3],
    };
  }
  if (id === 8) {
    const train = base.slice(0, 20),
      f = model(train, Math.round(b), 0.001),
      leaked = Math.round(a),
      modified = test.map((p, i) => ({ x: p.x, y: i < leaked ? p.y : f(p.x) }));
    const reported =
      test.reduce((s, p, i) => s + (p.y - modified[i].y) ** 2, 0) / test.length;
    return {
      curves: [
        { name: "Test labels", color: green, points: test, dots: true },
        {
          name: "Predictions (leaked labels copied)",
          color: orange,
          points: modified,
          dots: true,
        },
        { name: "Model", color: blue, points: line(f) },
      ],
      metrics: `Reported test error ${fmt(reported)} · Untouched fresh-set error ${fmt(mse(fresh, f))}`,
      axes: "Input vs target",
      domain: [-1.8, 1.8, -3, 3],
    };
  }
  let train: Point[],
    valid: Point[] = [],
    hold = test,
    d: number,
    lam = 0.0001;
  if (id === 4) {
    const shift = Math.round(b);
    train = base.filter((_, i) => (i + shift) % 5 < 3);
    valid = base.filter((_, i) => (i + shift) % 5 === 3);
    hold = base.filter((_, i) => (i + shift) % 5 === 4);
    d = degree;
  } else if (id === 5) {
    train = data(Math.round(b), 3);
    d = degree;
  } else {
    train = data(16, 3);
    d = Math.round(b);
    lam = a;
  }
  const co = fit(train, d, lam),
    f = (x: number) => predict(co, x),
    curves: Curve[] = [
      { name: "Training", color: green, points: train, dots: true },
      {
        name: id === 4 ? "Test" : "Test data",
        color: orange,
        points: hold,
        dots: true,
      },
      { name: "Model", color: blue, points: line(f) },
    ];
  if (valid.length)
    curves.push({
      name: "Validation",
      color: purple,
      points: valid,
      dots: true,
    });
  return {
    curves,
    metrics: `Training error ${fmt(mse(train, f))}${valid.length ? ` · Validation ${fmt(mse(valid, f))}` : ""} · Test error ${fmt(mse(hold, f))}${id === 7 ? ` · Coefficient norm ${fmt(Math.sqrt(co.slice(1).reduce((s, x) => s + x * x, 0)))}` : ""}`,
    axes: "Input vs target",
    domain: [-1.8, 1.8, -3, 3],
  };
}
function Plot({
  curves,
  domain,
  axes,
}: {
  curves: Curve[];
  domain: [number, number, number, number];
  axes: string;
}) {
  const [xmin, xmax, ymin, ymax] = domain,
    sx = (x: number) => 50 + ((x - xmin) / (xmax - xmin)) * 500,
    sy = (y: number) => 275 - ((y - ymin) / (ymax - ymin)) * 240;
  return (
    <>
      <svg
        className="lab-plot"
        viewBox="0 0 570 310"
        role="img"
        aria-label={axes}
      >
        <defs>
          <clipPath id="lab-clip">
            <rect x="50" y="35" width="500" height="240" />
          </clipPath>
        </defs>
        {Array.from({ length: 5 }, (_, i) => {
          const y = ymin + ((ymax - ymin) * i) / 4;
          return (
            <g key={i}>
              <line
                className="grid-line"
                x1="50"
                x2="550"
                y1={sy(y)}
                y2={sy(y)}
              />
              <text className="tick" x="43" y={sy(y) + 4} textAnchor="end">
                {Number(y.toFixed(1))}
              </text>
            </g>
          );
        })}
        <g clipPath="url(#lab-clip)">
          {curves.map((curve, i) => (
            <g key={i}>
              {curve.points.length > 1 && !curve.dots && (
                <polyline
                  fill="none"
                  stroke={curve.color}
                  strokeWidth="2.5"
                  points={curve.points
                    .filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y))
                    .map(
                      (p) =>
                        `${sx(p.x)},${sy(Math.max(ymin - 10, Math.min(ymax + 10, p.y)))}`,
                    )
                    .join(" ")}
                />
              )}
              {curve.dots &&
                curve.points.map((p, j) => (
                  <circle
                    key={j}
                    cx={sx(p.x)}
                    cy={sy(p.y)}
                    r="4"
                    fill={curve.color}
                    opacity=".85"
                  />
                ))}
              {curve.dots &&
                curve.points.length > 2 &&
                (axes.includes("Training step") ||
                  axes.includes("squared loss") ||
                  axes.includes("mean squared error")) && (
                  <polyline
                    fill="none"
                    stroke={curve.color}
                    strokeWidth="1.5"
                    opacity=".5"
                    points={curve.points
                      .map((p) => `${sx(p.x)},${sy(p.y)}`)
                      .join(" ")}
                  />
                )}
            </g>
          ))}
        </g>
        <text className="tick" x="50" y="298">
          {Number(xmin.toFixed(1))}
        </text>
        <text className="tick" x="550" y="298" textAnchor="end">
          {Number(xmax.toFixed(1))}
        </text>
      </svg>
      <div className="lab-axis">{axes}</div>
      <div className="lab-legend">
        {curves
          .filter(
            (c, i) =>
              c.name && curves.findIndex((x) => x.name === c.name) === i,
          )
          .map((c) => (
            <span key={c.name}>
              <i style={{ background: c.color }} />
              {c.name}
            </span>
          ))}
      </div>
    </>
  );
}
export default function LearningLab() {
  const [selected, setSelected] = useState(-1);
  const [values, setValues] = useState<number[]>(
    lessons[0].controls.map((c) => c.initial),
  );
  const lesson = lessons[Math.max(0, selected)];
  const result = useMemo(
    () => simulation(Math.max(0, selected), values),
    [selected, values],
  );
  function select(i: number) {
    setSelected(i);
    setValues(lessons[i].controls.map((c) => c.initial));
  }
  return (
    <section className="learning-section" id="learning-process">
      <div className="workspace-heading">
        <div>
          <div className="section-label">CHAPTER 02</div>
          <h2>The learning process</h2>
          <p className="lab-intro">
            Explore the fundamentals, one experiment at a time.
          </p>
        </div>
        <span className="lesson-count">13 lessons</span>
      </div>
      <div className="lab-layout">
        <nav className="lesson-nav" aria-label="Learning process lessons">
          <button
            onClick={() => setSelected(-1)}
            aria-current={selected === -1 ? "true" : undefined}
          >
            <span>01</span>Fit a line
          </button>
          {lessons.map((l, i) => (
            <button
              key={l.title}
              onClick={() => select(i)}
              aria-current={selected === i ? "true" : undefined}
            >
              <span>{String(i + 2).padStart(2, "0")}</span>
              {l.title}
            </button>
          ))}
        </nav>
        <article className="lab-content">
          {selected === -1 ? (
            <>
              <div className="section-label">
                LESSON 01 <span className="label-divider">/</span> THE LEARNING
                PROCESS
              </div>
              <h2>Fit a line</h2>
              <p className="lab-question">
                How can a model learn the relationship between two variables?
              </p>
              <FitLine />
              <div className="lab-explain">
                <div>
                  <h4>The idea</h4>
                  <p>
                    The line is the model. Its height is the prediction, and the
                    dotted gaps are prediction errors. Mean squared error
                    combines those mistakes into one score.
                  </p>
                </div>
                <div>
                  <h4>Your challenge</h4>
                  <p>
                    Adjust the slope and intercept to reduce the error. Then
                    reset and use training steps to see how the model improves
                    its fit.
                  </p>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="section-label">
                LESSON {String(selected + 2).padStart(2, "0")}{" "}
                <span className="label-divider">/</span> THE LEARNING PROCESS
              </div>
              <h2>{lesson.title}</h2>
              <p className="lab-question">{lesson.question}</p>
              <div className="lab-main">
                <div className="lab-chart">
                  <Plot
                    curves={result.curves}
                    domain={result.domain || [-1.8, 1.8, -3, 3]}
                    axes={result.axes}
                  />
                  <p className="lab-metrics" aria-live="polite">
                    {result.metrics}
                  </p>
                </div>
                <div className="lab-controls">
                  <h4>Try it yourself</h4>
                  {lesson.controls.map((control, i) => (
                    <label key={control.label} className="lab-slider">
                      <span>
                        {control.label}
                        <output>{values[i]}</output>
                      </span>
                      <input
                        type="range"
                        min={control.min}
                        max={
                          selected === 11 && i === 1 ? values[0] : control.max
                        }
                        step={control.step}
                        value={values[i]}
                        onChange={(e) =>
                          setValues((v) => {
                            const next = v.map((x, j) =>
                              j === i ? Number(e.target.value) : x,
                            );
                            if (selected === 11 && i === 0)
                              next[1] = Math.min(next[1], next[0]);
                            return next;
                          })
                        }
                      />
                    </label>
                  ))}
                  <button
                    className="lab-reset"
                    onClick={() =>
                      setValues(lesson.controls.map((c) => c.initial))
                    }
                  >
                    Reset controls
                  </button>
                </div>
              </div>
              <div className="lab-explain">
                <div>
                  <h4>The idea</h4>
                  <p>{lesson.idea}</p>
                </div>
                <div>
                  <h4>Your challenge</h4>
                  <p>{lesson.challenge}</p>
                </div>
              </div>
            </>
          )}
          <LessonDetails chapter="learning" index={selected + 1} />
        </article>
      </div>
    </section>
  );
}
