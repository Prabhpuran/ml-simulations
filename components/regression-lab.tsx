"use client";
import { useState } from "react";
import LessonDetails from "./lesson-details";

type Point = { x: number; y: number };
type Curve = { name: string; color: string; points: Point[]; dots?: boolean };
type Slider = {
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
  controls: Slider[];
  options?: string[];
  optionLabel?: string;
};
const lessons: Lesson[] = [
  {
    title: "Linear regression with multiple features",
    question: "How do two inputs combine to make a prediction?",
    idea: "A multiple linear regression model predicts a target as an intercept plus one coefficient per feature. The plot shows a slice of the fitted plane at the selected value of the second feature.",
    challenge:
      "Change the second feature and see how the slice and prediction move. Then change the first feature and compare the prediction.",
    controls: [
      { label: "First feature x₁", min: -1, max: 1, step: 0.1, initial: 0.2 },
      { label: "Second feature x₂", min: -1, max: 1, step: 0.1, initial: 0 },
    ],
  },
  {
    title: "Polynomial regression",
    question: "How can a linear model fit a curved relationship?",
    idea: "Polynomial regression uses x, x², and higher powers as features. Increasing degree makes the fitted curve more flexible, which can fit noise as well as signal.",
    challenge:
      "Increase the degree and compare training with held-out error. Change the sample and see whether the best degree stays the same.",
    controls: [
      { label: "Polynomial degree", min: 0, max: 9, step: 1, initial: 1 },
      { label: "Sample sequence", min: 1, max: 15, step: 1, initial: 3 },
    ],
  },
  {
    title: "Ridge and lasso regression",
    question: "How do penalties change regression coefficients?",
    idea: "Ridge adds a squared-coefficient penalty; lasso adds an absolute-coefficient penalty. They can reduce sensitivity to noisy data, but too much penalty can underfit.",
    challenge:
      "Increase the penalty for each method. Watch the coefficients and compare training with held-out error.",
    options: ["Ridge", "Lasso"],
    optionLabel: "Penalty",
    controls: [
      { label: "Penalty strength", min: 0, max: 2, step: 0.02, initial: 0 },
    ],
  },
  {
    title: "Regression with outliers",
    question: "How does an unusual observation affect a fitted line?",
    idea: "Squared-error regression gives large residuals substantial influence. Huber regression reduces the influence of large residuals while still using all observations.",
    challenge:
      "Move the outlier upward and compare ordinary least squares with Huber regression.",
    controls: [
      { label: "Outlier target value", min: -3, max: 8, step: 0.1, initial: 3 },
    ],
  },
  {
    title: "Prediction intervals",
    question: "How uncertain might an individual future observation be?",
    idea: "A prediction interval gives a range for a future observation under a specified model and assumptions. It is wider than uncertainty about the mean because individual observations also have noise.",
    challenge:
      "Increase the confidence level and noise. How does the interval for the selected input change?",
    options: ["90%", "95%", "99%"],
    optionLabel: "Interval level",
    controls: [
      { label: "Selected input x", min: -2, max: 2, step: 0.1, initial: 0 },
      {
        label: "Known noise standard deviation",
        min: 0.2,
        max: 1.5,
        step: 0.1,
        initial: 0.6,
      },
    ],
  },
  {
    title: "Regression metrics",
    question: "How do different metrics describe prediction error?",
    idea: "MAE averages absolute errors, MSE averages squared errors, and RMSE is the square root of MSE. R² compares squared error with predicting the observed mean.",
    challenge:
      "Adjust the slope and intercept. Can the R² become negative? Compare how MAE and RMSE respond to large errors.",
    controls: [
      { label: "Prediction slope", min: -1, max: 3, step: 0.1, initial: 1 },
      { label: "Prediction intercept", min: -2, max: 3, step: 0.1, initial: 0 },
    ],
  },
];
const G = "#315d4a",
  O = "#d77645",
  B = "#486bb3",
  P = "#8f61a2",
  M = "#91a298";
const fmt = (x: number) => (Number.isFinite(x) ? x.toFixed(2) : "undefined");
const avg = (x: number[]) => x.reduce((a, b) => a + b, 0) / x.length;
const mse = (y: number[], p: number[]) => avg(y.map((v, i) => (v - p[i]) ** 2));
function random(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return (s + 0.5) / 4294967296;
  };
}
function normal(r: () => number) {
  return Math.sqrt(-2 * Math.log(r())) * Math.cos(2 * Math.PI * r());
}
function solve(matrix: number[][], rhs: number[]) {
  const n = rhs.length,
    a = matrix.map((row, i) => [...row, rhs[i]]);
  for (let j = 0; j < n; j++) {
    let best = j;
    for (let k = j + 1; k < n; k++)
      if (Math.abs(a[k][j]) > Math.abs(a[best][j])) best = k;
    [a[j], a[best]] = [a[best], a[j]];
    const d = a[j][j];
    if (Math.abs(d) < 1e-12) return Array(n).fill(0);
    for (let k = j; k <= n; k++) a[j][k] /= d;
    for (let i = 0; i < n; i++)
      if (i !== j) {
        const w = a[i][j];
        for (let k = j; k <= n; k++) a[i][k] -= w * a[j][k];
      }
  }
  return a.map((row) => row[n]);
}
function least(
  features: number[][],
  y: number[],
  penalty = 0,
  weights?: number[],
) {
  const n = features[0].length,
    m = Array.from({ length: n }, () => Array(n).fill(0)),
    r = Array(n).fill(0);
  features.forEach((f, k) => {
    const w = weights?.[k] ?? 1;
    for (let i = 0; i < n; i++) {
      r[i] += w * f[i] * y[k];
      for (let j = 0; j < n; j++) m[i][j] += w * f[i] * f[j];
    }
  });
  for (let i = 1; i < n; i++) m[i][i] += penalty * features.length;
  return solve(m, r);
}
function dot(a: number[], b: number[]) {
  return a.reduce((s, v, i) => s + v * b[i], 0);
}
function poly(x: number, n: number) {
  return Array.from({ length: n + 1 }, (_, i) => x ** i);
}
function lasso(X: number[][], y: number[], lambda: number) {
  const n = X.length,
    p = X[0].length,
    c = Array(p).fill(0);
  c[0] = avg(y);
  for (let k = 0; k < 3000; k++) {
    let change = 0;
    for (let j = 0; j < p; j++) {
      let rho = 0,
        den = 0;
      for (let i = 0; i < n; i++) {
        const residual = y[i] - dot(c, X[i]) + c[j] * X[i][j];
        rho += (X[i][j] * residual) / n;
        den += X[i][j] ** 2 / n;
      }
      const next =
        j === 0
          ? rho / den
          : (Math.sign(rho) * Math.max(0, Math.abs(rho) - lambda)) / den;
      change = Math.max(change, Math.abs(next - c[j]));
      c[j] = next;
    }
    if (change < 1e-9) break;
  }
  return c;
}
function curve(fn: (x: number) => number, min = -1, max = 1): Point[] {
  return Array.from({ length: 120 }, (_, i) => {
    const x = min + ((max - min) * i) / 119;
    return { x, y: fn(x) };
  });
}
function Plot({
  series,
  domain,
  axis,
}: {
  series: Curve[];
  domain: [number, number, number, number];
  axis: string;
}) {
  const [xmin, xmax, ymin, ymax] = domain,
    sx = (x: number) => 50 + ((x - xmin) / (xmax - xmin)) * 480,
    sy = (y: number) => 260 - ((y - ymin) / (ymax - ymin)) * 220;
  return (
    <>
      <svg
        className="foundation-plot"
        viewBox="0 0 550 300"
        role="img"
        aria-label={axis}
      >
        <defs>
          <clipPath id="reg-clip">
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
                {Number(y.toFixed(1))}
              </text>
            </g>
          );
        })}
        <g clipPath="url(#reg-clip)">
          {series.map((s, i) => (
            <g key={i}>
              {s.dots ? (
                s.points.map((p, j) => (
                  <circle
                    key={j}
                    cx={sx(p.x)}
                    cy={sy(p.y)}
                    r="4.5"
                    fill={s.color}
                  />
                ))
              ) : (
                <polyline
                  fill="none"
                  stroke={s.color}
                  strokeWidth="2.5"
                  points={s.points
                    .filter((p) => Number.isFinite(p.y))
                    .map(
                      (p) =>
                        `${sx(p.x)},${sy(Math.max(ymin - 100, Math.min(ymax + 100, p.y)))}`,
                    )
                    .join(" ")}
                />
              )}
            </g>
          ))}
        </g>
        <text className="tick" x="50" y="282">
          {xmin}
        </text>
        <text className="tick" x="530" y="282" textAnchor="end">
          {xmax}
        </text>
      </svg>
      <div className="lab-axis">{axis}</div>
      <div className="lab-legend">
        {series.map((s, i) => (
          <span key={i}>
            <i style={{ background: s.color }} />
            {s.name}
          </span>
        ))}
      </div>
    </>
  );
}
function Table({
  headers,
  rows,
}: {
  headers: string[];
  rows: (string | number)[][];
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
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
function Example({
  id,
  values,
  option,
}: {
  id: number;
  values: number[];
  option: string;
}) {
  const [a, b] = values;
  if (id === 0) {
    const X = Array.from({ length: 25 }, (_, i) => [
        1,
        ((i % 5) - 2) / 2,
        (Math.floor(i / 5) - 2) / 2,
      ]),
      y = X.map((v, i) => 1 + 1.5 * v[1] - 0.8 * v[2] + 0.12 * Math.sin(i * 2)),
      c = least(X, y),
      predict = (x: number, z: number) => dot(c, [1, x, z]),
      adjusted = X.map((v, i) => ({ x: v[1], y: y[i] + c[2] * (b - v[2]) }));
    return (
      <>
        <Plot
          domain={[-1, 1, -2, 4]}
          axis="First feature x₁ vs target, shown at selected x₂"
          series={[
            {
              name: "Training points adjusted to slice",
              color: G,
              points: adjusted,
              dots: true,
            },
            {
              name: "Fitted plane slice",
              color: O,
              points: curve((x) => predict(x, b)),
            },
            {
              name: "Selected prediction",
              color: B,
              points: [{ x: a, y: predict(a, b) }],
              dots: true,
            },
          ]}
        />
        <p className="foundation-result">
          Prediction {fmt(predict(a, b))} = {fmt(c[0])} + {fmt(c[1])}·x₁ + (
          {fmt(c[2])})·x₂
        </p>
        <p className="foundation-note">
          The scatter points are adjusted by the fitted x₂ effect so they can be
          compared on this two-dimensional slice.
        </p>
      </>
    );
  }
  if (id === 1) {
    const r = random(128 + b * 97),
      xs = Array.from({ length: 12 }, (_, i) => -1 + (2 * i) / 11),
      ys = xs.map((x) => Math.sin(Math.PI * x) + normal(r) * 0.22),
      test = Array.from({ length: 31 }, (_, i) => -1 + (2 * i) / 30),
      testy = test.map((x) => Math.sin(Math.PI * x)),
      c = least(
        xs.map((x) => poly(x, a)),
        ys,
        1e-7,
      ),
      f = (x: number) => dot(c, poly(x, a));
    return (
      <>
        <Plot
          domain={[-1, 1, -2.5, 2.5]}
          axis="Input x vs target"
          series={[
            {
              name: "Training",
              color: G,
              points: xs.map((x, i) => ({ x, y: ys[i] })),
              dots: true,
            },
            {
              name: "Noiseless test target",
              color: M,
              points: curve((x) => Math.sin(Math.PI * x)),
            },
            { name: "Fitted polynomial", color: O, points: curve(f) },
          ]}
        />
        <p className="foundation-result">
          Training MSE {fmt(mse(ys, xs.map(f)))} · Test MSE{" "}
          {fmt(mse(testy, test.map(f)))}
        </p>
        <p className="foundation-note">
          The held-out target is the true noiseless curve on a separate grid;
          the fit uses a tiny numerical stabilizer.
        </p>
      </>
    );
  }
  if (id === 2) {
    const r = random(12345),
      X = Array.from({ length: 24 }, () => [
        1,
        normal(r),
        normal(r),
        normal(r),
      ]),
      y = X.map((v) => 1 + 1.4 * v[1] - 0.9 * v[2] + normal(r) * 0.6),
      T = Array.from({ length: 100 }, () => [
        1,
        normal(r),
        normal(r),
        normal(r),
      ]),
      ty = T.map((v) => 1 + 1.4 * v[1] - 0.9 * v[2] + normal(r) * 0.6),
      c = option === "Ridge" ? least(X, y, a) : lasso(X, y, a / 2);
    return (
      <>
        <Table
          headers={["Coefficient", "Fitted value", "True value"]}
          rows={[
            ["Intercept", fmt(c[0]), "1.00"],
            ["Feature 1", fmt(c[1]), "1.40"],
            ["Feature 2", fmt(c[2]), "−0.90"],
            ["Noise feature", fmt(c[3]), "0.00"],
          ]}
        />
        <p className="foundation-result">
          Training MSE{" "}
          {fmt(
            mse(
              y,
              X.map((v) => dot(c, v)),
            ),
          )}{" "}
          · Test MSE{" "}
          {fmt(
            mse(
              ty,
              T.map((v) => dot(c, v)),
            ),
          )}
        </p>
        <p className="foundation-note">
          Objectives use mean squared error + λ × sum of squared coefficients
          (ridge) or mean squared error + λ × sum of absolute coefficients
          (lasso); the intercept is not penalized.
        </p>
      </>
    );
  }
  if (id === 3) {
    const xs = [-1, -0.8, -0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.8, 1],
      ys = xs.map((x, i) => 1 + 1.2 * x + 0.18 * Math.sin(i * 2)),
      X = xs.map((x) => [1, x]);
    ys[10] = a;
    const ols = least(X, ys);
    let huber = ols;
    for (let k = 0; k < 60; k++) {
      const weights = X.map((p, i) => {
          const err = Math.abs(ys[i] - dot(huber, p));
          return err <= 0.5 ? 1 : 0.5 / err;
        }),
        next = least(X, ys, 0, weights);
      if (Math.hypot(next[0] - huber[0], next[1] - huber[1]) < 1e-8) {
        huber = next;
        break;
      }
      huber = next;
    }
    return (
      <>
        <Plot
          domain={[-1, 1, -3, 8]}
          axis="Input x vs target"
          series={[
            {
              name: "Ordinary observations",
              color: G,
              points: xs.slice(0, -1).map((x, i) => ({ x, y: ys[i] })),
              dots: true,
            },
            { name: "Outlier", color: P, points: [{ x: 1, y: a }], dots: true },
            {
              name: "Least squares",
              color: O,
              points: curve((x) => dot(ols, [1, x])),
            },
            {
              name: "Huber fit",
              color: B,
              points: curve((x) => dot(huber, [1, x])),
            },
          ]}
        />
        <p className="foundation-result">
          Least-squares slope {fmt(ols[1])} · Huber slope {fmt(huber[1])}
        </p>
        <p className="foundation-note">
          Huber uses cutoff 0.5 and is fitted by iteratively reweighted least
          squares.
        </p>
      </>
    );
  }
  if (id === 4) {
    const r = random(999),
      xs = Array.from({ length: 12 }, (_, i) => -1 + (2 * i) / 11),
      ys = xs.map((x) => 1 + 0.8 * x + b * normal(r)),
      X = xs.map((x) => [1, x]),
      c = least(X, ys),
      f = (x: number) => dot(c, [1, x]),
      xm = avg(xs),
      sxx = xs.reduce((s, x) => s + (x - xm) ** 2, 0),
      z =
        option === "90%"
          ? 1.6448536269
          : option === "99%"
            ? 2.575829304
            : 1.959963985,
      half = (x: number) =>
        z * b * Math.sqrt(1 + 1 / xs.length + (x - xm) ** 2 / sxx);
    return (
      <>
        <Plot
          domain={[-2, 2, -7, 9]}
          axis="Input x vs target"
          series={[
            {
              name: "Training data",
              color: G,
              points: xs.map((x, i) => ({ x, y: ys[i] })),
              dots: true,
            },
            { name: "Predicted mean", color: O, points: curve(f, -2, 2) },
            {
              name: "Upper prediction bound",
              color: B,
              points: curve((x) => f(x) + half(x), -2, 2),
            },
            {
              name: "Lower prediction bound",
              color: P,
              points: curve((x) => f(x) - half(x), -2, 2),
            },
            {
              name: "Selected prediction",
              color: O,
              points: [{ x: a, y: f(a) }],
              dots: true,
            },
          ]}
        />
        <p className="foundation-result">
          At x = {fmt(a)}: prediction {fmt(f(a))} · {option} interval [
          {fmt(f(a) - half(a))}, {fmt(f(a) + half(a))}]
        </p>
        <p className="foundation-note">
          Assumes a correct linear model, independent normal errors, and known
          noise standard deviation. Predictions outside the training range
          extrapolate.
        </p>
      </>
    );
  }
  const xs = [-2, -1.5, -1, -0.5, 0, 0.5, 1, 1.5, 2],
    ys = xs.map((x, i) => 1 + 1.2 * x + 0.3 * Math.sin(i * 2)),
    pred = xs.map((x) => a * x + b),
    errors = ys.map((y, i) => y - pred[i]),
    mae = avg(errors.map(Math.abs)),
    sq = avg(errors.map((x) => x * x)),
    sst = ys.reduce((s, y) => s + (y - avg(ys)) ** 2, 0),
    r2 = 1 - errors.reduce((s, e) => s + e * e, 0) / sst;
  return (
    <>
      <Plot
        domain={[-2, 2, -5, 7]}
        axis="Input x vs target"
        series={[
          {
            name: "Observed",
            color: G,
            points: xs.map((x, i) => ({ x, y: ys[i] })),
            dots: true,
          },
          {
            name: "Predicted line",
            color: O,
            points: curve((x) => a * x + b, -2, 2),
          },
        ]}
      />
      <Table
        headers={["MAE", "MSE", "RMSE", "R²"]}
        rows={[[fmt(mae), fmt(sq), fmt(Math.sqrt(sq)), fmt(r2)]]}
      />
      <p className="foundation-note">
        R² is computed on these displayed examples relative to their observed
        mean.
      </p>
    </>
  );
}
export default function RegressionLab() {
  const [selected, setSelected] = useState(0),
    [values, setValues] = useState(lessons[0].controls.map((c) => c.initial)),
    [option, setOption] = useState(lessons[0].options?.[0] || "");
  const lesson = lessons[selected];
  function select(i: number) {
    setSelected(i);
    setValues(lessons[i].controls.map((c) => c.initial));
    setOption(lessons[i].options?.[0] || "");
  }
  return (
    <section
      className="learning-section foundations-lab"
      aria-labelledby="regression-heading"
    >
      <div className="section-label">CHAPTER 04 · 6 INTERACTIVE LESSONS</div>
      <h1 id="regression-heading">Regression</h1>
      <p className="lab-intro">
        Explore models that predict numerical values, from fitted lines to
        uncertainty and evaluation.
      </p>
      <div className="lab-layout">
        <nav className="lesson-nav" aria-label="Regression lessons">
          {lessons.map((l, i) => (
            <button
              type="button"
              key={l.title}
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
            <div className="lab-chart" aria-live="polite">
              <Example id={selected} values={values} option={option} />
            </div>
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
          <LessonDetails chapter="regression" index={selected} />
        </article>
      </div>
    </section>
  );
}
