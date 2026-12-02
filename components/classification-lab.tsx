"use client";
import { useState } from "react";
import LessonDetails from "./lesson-details";
type Point = { x: number; y: number };
type Series = { name: string; color: string; points: Point[]; dots?: boolean };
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
    title: "Decision boundaries",
    question: "How does a classifier divide the input space?",
    idea: "A decision boundary separates inputs assigned different classes. These points have fixed labels; changing the boundary changes predictions, not the data.",
    challenge:
      "Move and tilt the boundary. Can one line correctly separate all the examples?",
    controls: [
      { label: "Boundary offset", min: -2, max: 2, step: 0.1, initial: 0 },
      { label: "Boundary tilt", min: -2, max: 2, step: 0.1, initial: 1 },
    ],
  },
  {
    title: "Logistic regression",
    question: "How do weights become class probabilities?",
    idea: "Logistic regression applies a sigmoid to a weighted sum of inputs. The result lies between 0 and 1; the displayed parameters are adjusted manually.",
    challenge:
      "Change the two weights and bias. Watch the selected point's probability and the 0.5 boundary.",
    controls: [
      { label: "Weight for x", min: -3, max: 3, step: 0.1, initial: 1.5 },
      { label: "Weight for y", min: -3, max: 3, step: 0.1, initial: 1.5 },
      { label: "Bias", min: -3, max: 3, step: 0.1, initial: 0 },
    ],
  },
  {
    title: "Classification threshold",
    question: "What changes when we move the probability cutoff?",
    idea: "A predicted probability becomes a class decision only after choosing a threshold. Lowering it generally produces more positive predictions, including more false positives.",
    challenge:
      "Move the threshold and compare the confusion counts and positive predictions.",
    controls: [
      { label: "Positive threshold", min: 0, max: 1, step: 0.02, initial: 0.5 },
    ],
  },
  {
    title: "Confusion matrix",
    question: "What kinds of mistakes did the classifier make?",
    idea: "A confusion matrix compares actual labels with predictions. The four cells separate correct predictions from false positives and false negatives.",
    challenge:
      "Move the threshold and observe which cells gain or lose examples.",
    controls: [
      { label: "Positive threshold", min: 0, max: 1, step: 0.02, initial: 0.5 },
    ],
  },
  {
    title: "Precision and recall",
    question: "How do we balance finding positives against false alarms?",
    idea: "Precision is the fraction of predicted positives that are truly positive. Recall is the fraction of actual positives that were found.",
    challenge:
      "Move the threshold to increase recall. What happens to precision and the number of positive predictions?",
    controls: [
      { label: "Positive threshold", min: 0, max: 1, step: 0.02, initial: 0.5 },
    ],
  },
  {
    title: "ROC and precision–recall curves",
    question: "How do classifier tradeoffs change across all thresholds?",
    idea: "An ROC curve plots true-positive rate against false-positive rate. A precision–recall curve plots precision against recall. Both are traced by varying the cutoff.",
    challenge:
      "Move the threshold and locate the current operating point on each curve. Switch between ROC and precision–recall.",
    options: ["ROC", "Precision–recall"],
    optionLabel: "Curve",
    controls: [
      { label: "Positive threshold", min: 0, max: 1, step: 0.02, initial: 0.5 },
    ],
  },
  {
    title: "Probability calibration",
    question: "Do predicted probabilities match observed frequencies?",
    idea: "A calibrated group of predictions near 0.7 should contain about 70% positives, across sufficiently many similar predictions. Binning gives an approximate, sample-dependent view.",
    challenge:
      "Change the number of bins and compare mean predicted probability with observed positive frequency.",
    controls: [
      { label: "Number of bins", min: 2, max: 10, step: 1, initial: 5 },
    ],
  },
  {
    title: "Multiclass classification",
    question: "How can we choose among more than two classes?",
    idea: "This example assigns a score to each class based on distance from its center, then uses softmax to convert scores to probabilities. The highest probability determines the predicted class.",
    challenge:
      "Move the selected point near each center. Increase temperature and compare the probability spread.",
    controls: [
      { label: "Selected point x", min: -2, max: 2, step: 0.1, initial: 0 },
      { label: "Selected point y", min: -2, max: 2, step: 0.1, initial: 0 },
      { label: "Softmax temperature", min: 0.2, max: 3, step: 0.1, initial: 1 },
    ],
  },
  {
    title: "Cost-sensitive decisions",
    question: "How do different mistake costs influence the threshold?",
    idea: "False positives and false negatives can have different costs. This example calculates total cost on a fixed labeled sample at each candidate threshold.",
    challenge:
      "Increase the cost of missing a positive and compare your threshold with the cheapest candidate on this sample.",
    controls: [
      { label: "Positive threshold", min: 0, max: 1, step: 0.02, initial: 0.5 },
      { label: "False-negative cost", min: 0, max: 10, step: 0.5, initial: 3 },
      { label: "False-positive cost", min: 0, max: 10, step: 0.5, initial: 1 },
    ],
  },
];
const G = "#315d4a",
  O = "#d77645",
  B = "#486bb3",
  P = "#8f61a2",
  M = "#91a298";
const fmt = (x: number) => (Number.isFinite(x) ? x.toFixed(2) : "undefined");
function rand(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return (s + 0.5) / 4294967296;
  };
}
const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));
type Example = { x: number; y: number; label: number; score: number };
const r = rand(99371),
  data: Example[] = Array.from({ length: 160 }, () => {
    let x = (r() - 0.5) * 4,
      y = (r() - 0.5) * 4,
      score = sigmoid(1.2 * x + 1.1 * y - 0.3),
      label = r() < score ? 1 : 0;
    return { x, y, score, label };
  });
function stats(t: number) {
  let tp = 0,
    fp = 0,
    tn = 0,
    fn = 0;
  for (const p of data) {
    const pred = p.score >= t;
    if (p.label && pred) tp++;
    else if (p.label) fn++;
    else if (pred) fp++;
    else tn++;
  }
  return {
    tp,
    fp,
    tn,
    fn,
    precision: tp + fp ? tp / (tp + fp) : NaN,
    recall: tp / (tp + fn),
    fpr: fp / (fp + tn),
    accuracy: (tp + tn) / data.length,
  };
}
function plotLines(a: number, b: number, c: number) {
  if (Math.abs(b) > 0.001)
    return [
      { x: -2, y: (-c + 2 * a) / b },
      { x: 2, y: (-c - 2 * a) / b },
    ];
  if (Math.abs(a) > 0.001)
    return [
      { x: -c / a, y: -2 },
      { x: -c / a, y: 2 },
    ];
  return [];
}
function Plot({
  series,
  domain,
  axis,
}: {
  series: Series[];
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
          <clipPath id="class-clip">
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
        <g clipPath="url(#class-clip)">
          {series.map((s, i) => (
            <g key={i}>
              {s.dots ? (
                s.points.map((p, j) => (
                  <circle
                    key={j}
                    cx={sx(p.x)}
                    cy={sy(p.y)}
                    r="4"
                    fill={s.color}
                    opacity=".8"
                  />
                ))
              ) : (
                <polyline
                  fill="none"
                  stroke={s.color}
                  strokeWidth="2.5"
                  points={s.points
                    .filter((p) => Number.isFinite(p.x) && Number.isFinite(p.y))
                    .map((p) => `${sx(p.x)},${sy(p.y)}`)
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
          {rows.map((row, i) => (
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
function Example({
  id,
  values,
  option,
}: {
  id: number;
  values: number[];
  option: string;
}) {
  const [a, b, c] = values;
  const positive = data.filter((p) => p.label),
    negative = data.filter((p) => !p.label);
  if (id === 0) {
    const correct = data.filter(
      (p) => (p.y >= a + b * p.x ? 1 : 0) === p.label,
    ).length;
    return (
      <>
        <Plot
          domain={[-2, 2, -2, 2]}
          axis="Input x vs input y"
          series={[
            { name: "Actual positive", color: O, points: positive, dots: true },
            { name: "Actual negative", color: G, points: negative, dots: true },
            {
              name: "Decision boundary",
              color: B,
              points: [
                { x: -2, y: a - 2 * b },
                { x: 2, y: a + 2 * b },
              ],
            },
          ]}
        />
        <p className="foundation-result">
          Correctly classified {correct} of {data.length} · Accuracy{" "}
          {fmt(correct / data.length)}
        </p>
        <p className="foundation-note">
          Points above the line are classified positive. Overlapping labels need
          not be separable by a straight line.
        </p>
      </>
    );
  }
  if (id === 1) {
    const prob = sigmoid(a * 0.7 + b * 0.4 + c),
      boundary = plotLines(a, b, c);
    return (
      <>
        <Plot
          domain={[-2, 2, -2, 2]}
          axis="Input x vs input y"
          series={[
            { name: "Actual positive", color: O, points: positive, dots: true },
            { name: "Actual negative", color: G, points: negative, dots: true },
            { name: "0.5 boundary", color: B, points: boundary },
            {
              name: "Selected point (0.7, 0.4)",
              color: P,
              points: [{ x: 0.7, y: 0.4 }],
              dots: true,
            },
          ]}
        />
        <p className="foundation-result">
          P(positive | x = 0.7, y = 0.4) = {fmt(prob)}
        </p>
        <p className="foundation-note">
          Sigmoid({fmt(a)} × 0.7 + {fmt(b)} × 0.4 + {fmt(c)}).{" "}
          {boundary.length === 0
            ? "Both weights are zero, so the predicted probability is constant and there is no unique boundary."
            : "The line marks a predicted probability of 0.5."}
        </p>
      </>
    );
  }
  if (id === 2 || id === 3 || id === 4) {
    const s = stats(a);
    return (
      <>
        <Table
          headers={["Actual / predicted", "Positive", "Negative"]}
          rows={[
            ["Positive", s.tp, s.fn],
            ["Negative", s.fp, s.tn],
          ]}
        />
        <p className="foundation-result">
          Accuracy {fmt(s.accuracy)} · Precision {fmt(s.precision)} · Recall{" "}
          {fmt(s.recall)}
        </p>
        <p className="foundation-note">
          {s.tp + s.fp} predicted positive out of {data.length}.{" "}
          {Number.isNaN(s.precision)
            ? "Precision is undefined because no examples are predicted positive."
            : ""}
        </p>
        {id === 4 && (
          <Plot
            domain={[0, 1, 0, 1]}
            axis="Threshold vs precision and recall"
            series={[
              {
                name: "Precision",
                color: O,
                points: Array.from({ length: 51 }, (_, i) => ({
                  x: i / 50,
                  y: stats(i / 50).precision,
                })).filter((p) => Number.isFinite(p.y)),
              },
              {
                name: "Recall",
                color: G,
                points: Array.from({ length: 51 }, (_, i) => ({
                  x: i / 50,
                  y: stats(i / 50).recall,
                })),
              },
              {
                name: "Current precision",
                color: O,
                points: Number.isFinite(s.precision)
                  ? [{ x: a, y: s.precision }]
                  : [],
                dots: true,
              },
              {
                name: "Current recall",
                color: G,
                points: [{ x: a, y: s.recall }],
                dots: true,
              },
            ]}
          />
        )}
      </>
    );
  }
  if (id === 5) {
    const thresholds = Array.from({ length: 102 }, (_, i) =>
        i === 0 ? 1.00001 : 1 - (i - 1) / 100,
      ),
      all = thresholds.map(stats),
      current = stats(a),
      roc = option === "ROC",
      curve = roc
        ? all.map((s) => ({ x: s.fpr, y: s.recall }))
        : [
            { x: 0, y: 1 },
            ...all
              .filter((s) => Number.isFinite(s.precision))
              .map((s) => ({ x: s.recall, y: s.precision })),
          ],
      point = roc
        ? { x: current.fpr, y: current.recall }
        : { x: current.recall, y: current.precision };
    return (
      <>
        <Plot
          domain={[0, 1, 0, 1]}
          axis={
            roc
              ? "False-positive rate vs true-positive rate"
              : "Recall vs precision"
          }
          series={[
            { name: option, color: G, points: curve },
            {
              name: "Current threshold",
              color: O,
              points: Number.isFinite(point.y) ? [point] : [],
              dots: true,
            },
            ...(roc
              ? [
                  {
                    name: "Random reference",
                    color: M,
                    points: [
                      { x: 0, y: 0 },
                      { x: 1, y: 1 },
                    ],
                  },
                ]
              : []),
          ]}
        />
        <p className="foundation-result">
          Threshold {fmt(a)} ·{" "}
          {roc
            ? `FPR ${fmt(current.fpr)} · TPR ${fmt(current.recall)}`
            : `Recall ${fmt(current.recall)} · Precision ${fmt(current.precision)}`}
        </p>
        <p className="foundation-note">
          The precision–recall curve uses the conventional (recall 0, precision
          1) endpoint when no positives are predicted.
        </p>
      </>
    );
  }
  if (id === 6) {
    const bins = Array.from({ length: a }, (_, i) => {
      let sample = data.filter(
        (p) => Math.min(a - 1, Math.floor(p.score * a)) === i,
      );
      return sample.length
        ? {
            x: sample.reduce((s, p) => s + p.score, 0) / sample.length,
            y: sample.reduce((s, p) => s + p.label, 0) / sample.length,
            n: sample.length,
            range: `${fmt(i / a)}–${fmt((i + 1) / a)}`,
          }
        : null;
    }).filter(
      (x): x is { x: number; y: number; n: number; range: string } =>
        x !== null,
    );
    return (
      <>
        <Plot
          domain={[0, 1, 0, 1]}
          axis="Mean predicted probability vs observed positive fraction"
          series={[
            {
              name: "Perfect calibration",
              color: M,
              points: [
                { x: 0, y: 0 },
                { x: 1, y: 1 },
              ],
            },
            { name: "Observed bins", color: O, points: bins, dots: true },
          ]}
        />
        <Table
          headers={[
            "Probability bin",
            "Count",
            "Mean prediction",
            "Positive fraction",
          ]}
          rows={bins.map((q) => [q.range, q.n, fmt(q.x), fmt(q.y)])}
        />
        <p className="foundation-note">
          Empty bins are omitted. The data-generating probabilities are known
          here, but small bins still fluctuate by chance.
        </p>
      </>
    );
  }
  if (id === 7) {
    const centers = [
        { x: -1, y: -0.8, name: "Class A", color: G },
        { x: 1, y: -0.8, name: "Class B", color: O },
        { x: 0, y: 1.1, name: "Class C", color: B },
      ],
      scores = centers.map((p) => -((a - p.x) ** 2 + (b - p.y) ** 2) / c),
      m = Math.max(...scores),
      ex = scores.map((x) => Math.exp(x - m)),
      sum = ex.reduce((x, y) => x + y, 0),
      prob = ex.map((x) => x / sum),
      best = prob.indexOf(Math.max(...prob));
    return (
      <>
        <Plot
          domain={[-2, 2, -2, 2]}
          axis="Input x vs input y"
          series={[
            ...centers.map((p) => ({
              name: p.name,
              color: p.color,
              points: [p],
              dots: true,
            })),
            {
              name: "Selected point",
              color: P,
              points: [{ x: a, y: b }],
              dots: true,
            },
          ]}
        />
        <Table
          headers={["Class", "Softmax probability"]}
          rows={centers.map((p, i) => [p.name, fmt(prob[i])])}
        />
        <p className="foundation-result">Predicted: {centers[best].name}</p>
        <p className="foundation-note">
          Scores are negative squared distances to the three fixed centers
          divided by temperature.
        </p>
      </>
    );
  }
  const cur = stats(a),
    cost = (s: ReturnType<typeof stats>) => b * s.fn + c * s.fp,
    candidates = Array.from({ length: 101 }, (_, i) => ({
      t: i / 100,
      s: stats(i / 100),
    })),
    best = candidates.reduce((p, q) => (cost(q.s) < cost(p.s) ? q : p));
  return (
    <>
      <Table
        headers={["Actual / predicted", "Positive", "Negative"]}
        rows={[
          ["Positive", cur.tp, cur.fn],
          ["Negative", cur.fp, cur.tn],
        ]}
      />
      <p className="foundation-result">
        Current total cost {fmt(cost(cur))} · Cheapest tested threshold{" "}
        {fmt(best.t)} · Minimum cost {fmt(cost(best.s))}
      </p>
      <p className="foundation-note">
        Cost = {fmt(b)} × false negatives + {fmt(c)} × false positives.
        Thresholds 0.00–1.00 in increments of 0.01 are tested on this same
        sample; this is not an unbiased estimate of future cost.
      </p>
    </>
  );
}
export default function ClassificationLab() {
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
      aria-labelledby="classification-heading"
    >
      <div className="section-label">CHAPTER 05 · 9 INTERACTIVE LESSONS</div>
      <h1 id="classification-heading">Classification</h1>
      <p className="lab-intro">
        Explore how models predict categories, measure mistakes, and make
        decisions.
      </p>
      <div className="lab-layout">
        <nav className="lesson-nav" aria-label="Classification lessons">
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
          <LessonDetails chapter="classification" index={selected} />
        </article>
      </div>
    </section>
  );
}
