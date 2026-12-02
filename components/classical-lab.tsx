"use client";
import { useMemo, useState } from "react";
import LessonDetails from "./lesson-details";

type Point = { x: number; y: number; label: number };
type Predict = (x: number, y: number) => number;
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
    title: "k-nearest neighbors",
    question: "Can nearby examples vote on a prediction?",
    idea: "k-nearest neighbors finds the k closest training examples, then assigns the most common class. The colored regions show its predictions across the plane.",
    challenge:
      "Change k and move the query point. How do its neighbors and the prediction change?",
    controls: [
      { label: "Number of neighbors k", min: 1, max: 19, step: 2, initial: 3 },
      { label: "Query x", min: -2, max: 2, step: 0.1, initial: 0 },
      { label: "Query y", min: -2, max: 2, step: 0.1, initial: 0 },
    ],
  },
  {
    title: "Decision trees",
    question: "How does a tree divide a feature space?",
    idea: "A decision tree recursively chooses feature thresholds that reduce class impurity. Its leaf predictions create rectangular regions.",
    challenge:
      "Increase the maximum depth. How do the regions and held-out accuracy change?",
    controls: [
      { label: "Maximum tree depth", min: 0, max: 5, step: 1, initial: 2 },
    ],
  },
  {
    title: "Tree pruning",
    question: "Why might a smaller tree generalize better?",
    idea: "A fully grown tree can model noise. Limiting its maximum depth is pre-pruning: it stops splits before they create a larger tree.",
    challenge:
      "Compare a deep tree with shallower depth limits. Watch training and held-out accuracy.",
    controls: [
      { label: "Maximum tree depth", min: 0, max: 8, step: 1, initial: 2 },
    ],
  },
  {
    title: "Random forests",
    question: "How do many varied trees vote together?",
    idea: "Each tree uses a bootstrapped sample and a random subset of features at each split. Their votes combine into one prediction.",
    challenge:
      "Change the number and depth of trees. Compare training and held-out accuracy.",
    controls: [
      { label: "Number of trees", min: 1, max: 15, step: 1, initial: 7 },
      { label: "Maximum tree depth", min: 1, max: 6, step: 1, initial: 4 },
    ],
  },
  {
    title: "Bagging",
    question: "What changes when we average models trained on resampled data?",
    idea: "Bagging trains each tree on a bootstrap sample drawn with replacement, then combines predictions by majority vote. All features remain available at each split.",
    challenge:
      "Compare one tree with several trees using the same depth. Do the prediction regions become more stable?",
    controls: [
      { label: "Number of trees", min: 1, max: 15, step: 1, initial: 7 },
      { label: "Maximum tree depth", min: 1, max: 6, step: 1, initial: 4 },
    ],
  },
  {
    title: "Boosting",
    question: "How can simple models learn in sequence?",
    idea: "AdaBoost fits a sequence of decision stumps. Each round increases the relative weight of incorrectly classified training examples, then combines stump votes.",
    challenge:
      "Add boosting rounds and compare the decision regions and accuracies.",
    controls: [
      { label: "Boosting rounds", min: 1, max: 20, step: 1, initial: 4 },
    ],
  },
  {
    title: "Support vector machines",
    question: "How does a margin influence a linear boundary?",
    idea: "A linear soft-margin SVM balances a large margin with hinge-loss penalties for training examples inside the margin or on the wrong side.",
    challenge:
      "Change the penalty C. How does the linear boundary and its accuracy respond?",
    controls: [{ label: "Penalty C", min: 0.1, max: 5, step: 0.1, initial: 1 }],
  },
  {
    title: "Kernel methods",
    question: "How can similarity lead to a nonlinear boundary?",
    idea: "This kernel perceptron compares points using an RBF similarity. A narrower or wider similarity changes which training points influence each prediction.",
    challenge:
      "Change the kernel width parameter γ. Compare the prediction regions and held-out accuracy.",
    controls: [
      { label: "RBF parameter γ", min: 0.1, max: 4, step: 0.1, initial: 1 },
    ],
  },
  {
    title: "Naive Bayes",
    question: "How can class probabilities be combined from features?",
    idea: "Gaussian naive Bayes fits a mean and variance for each feature within each class, assumes conditional independence, and combines those densities with class priors.",
    challenge:
      "Adjust variance smoothing. Watch how the predicted regions and test accuracy change.",
    controls: [
      {
        label: "Variance smoothing",
        min: 0.01,
        max: 1,
        step: 0.01,
        initial: 0.1,
      },
    ],
  },
  {
    title: "Model comparison",
    question: "How do different classifiers behave on the same data?",
    idea: "Each model is fitted to the same training points and evaluated on the same independent test points. The numbers are one sample, not a universal ranking.",
    challenge:
      "Switch models and compare their regions, training accuracy, and held-out accuracy.",
    options: [
      "k-nearest neighbors",
      "Decision tree",
      "Random forest",
      "Boosting",
      "Linear SVM",
      "RBF kernel perceptron",
      "Gaussian naive Bayes",
    ],
    optionLabel: "Model",
    controls: [
      { label: "Sample sequence", min: 1, max: 12, step: 1, initial: 1 },
    ],
  },
];
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return (s + 0.5) / 4294967296;
  };
}
function sample(n: number, seed: number): Point[] {
  const r = rng(seed);
  return Array.from({ length: n }, () => {
    let x = 4 * r() - 2,
      y = 4 * r() - 2,
      label = x * x + y * y < 1.8 ? 1 : 0;
    if (r() < 0.06) label = 1 - label;
    return { x, y, label };
  });
}
const base = sample(64, 923),
  test = sample(180, 716);
const distance = (p: Point, x: number, y: number) =>
  (p.x - x) ** 2 + (p.y - y) ** 2;
function nearest(train: Point[], k: number, x: number, y: number) {
  return [...train]
    .sort((a, b) => distance(a, x, y) - distance(b, x, y))
    .slice(0, k);
}
function knn(train: Point[], k: number): Predict {
  return (x, y) => {
    const n = nearest(train, k, x, y);
    return n.reduce((s, p) => s + p.label, 0) > n.length / 2 ? 1 : 0;
  };
}
const majority = (p: Point[]) =>
  p.reduce((s, x) => s + x.label, 0) >= p.length / 2 ? 1 : 0;
type Node = {
  label: number;
  axis?: "x" | "y";
  threshold?: number;
  left?: Node;
  right?: Node;
};
function tree(train: Point[], depth: number, random?: () => number): Node {
  const node: Node = { label: majority(train) };
  if (
    depth === 0 ||
    train.length < 2 ||
    train.every((p) => p.label === train[0].label)
  )
    return node;
  const axes: ("x" | "y")[] = random
    ? [random() < 0.5 ? "x" : "y"]
    : ["x", "y"];
  let best = Infinity,
    axis: "x" | "y" = "x",
    threshold = 0;
  for (const col of axes) {
    const sorted = [...train].sort((a, b) => a[col] - b[col]);
    let total = sorted.reduce((s, p) => s + p.label, 0),
      left = 0;
    for (let i = 1; i < sorted.length; i++) {
      left += sorted[i - 1].label;
      if (sorted[i - 1][col] === sorted[i][col]) continue;
      let right = total - left,
        l = i,
        r = sorted.length - i,
        score =
          l * (left / l) * (1 - left / l) + r * (right / r) * (1 - right / r);
      if (score < best) {
        best = score;
        axis = col;
        threshold = (sorted[i - 1][col] + sorted[i][col]) / 2;
      }
    }
  }
  if (!Number.isFinite(best)) return node;
  const l = train.filter((p) => p[axis] < threshold),
    r = train.filter((p) => p[axis] >= threshold);
  if (!l.length || !r.length) return node;
  return {
    ...node,
    axis,
    threshold,
    left: tree(l, depth - 1, random),
    right: tree(r, depth - 1, random),
  };
}
function treePredict(n: Node, x: number, y: number): number {
  if (!n.axis) return n.label;
  return treePredict(
    (n.axis === "x" ? x : y) < n.threshold! ? n.left! : n.right!,
    x,
    y,
  );
}
function ensemble(
  train: Point[],
  count: number,
  depth: number,
  randomFeatures: boolean,
): Predict {
  const r = rng(4431),
    trees = Array.from({ length: count }, () => {
      const boot = Array.from(
        { length: train.length },
        () => train[Math.floor(r() * train.length)],
      );
      return tree(boot, depth, randomFeatures ? r : undefined);
    });
  return (x, y) =>
    trees.reduce((s, t) => s + treePredict(t, x, y), 0) > trees.length / 2
      ? 1
      : 0;
}
function boosting(train: Point[], rounds: number): Predict {
  let weights = train.map(() => 1 / train.length);
  let stumps: {
    axis: "x" | "y";
    t: number;
    polarity: number;
    alpha: number;
  }[] = [];
  const fallback = majority(train);
  for (let round = 0; round < rounds; round++) {
    let best = { axis: "x" as "x" | "y", t: 0, polarity: 1, err: Infinity };
    for (const axis of ["x", "y"] as const) {
      const vals = [...new Set(train.map((p) => p[axis]))].sort(
          (a, b) => a - b,
        ),
        ts = [
          -Infinity,
          ...vals.slice(1).map((v, i) => (v + vals[i]) / 2),
          Infinity,
        ];
      for (const t of ts)
        for (const polarity of [1, -1]) {
          let err = 0;
          for (let i = 0; i < train.length; i++) {
            const pred = (train[i][axis] >= t ? 1 : -1) * polarity;
            if (pred !== (train[i].label ? 1 : -1)) err += weights[i];
          }
          if (err < best.err) best = { axis, t, polarity, err };
        }
    }
    if (best.err >= 0.5 - 1e-12) break;
    const e = Math.max(1e-9, best.err),
      alpha = 0.5 * Math.log((1 - e) / e);
    stumps.push({ ...best, alpha });
    weights = weights.map(
      (w, i) =>
        w *
        Math.exp(
          -alpha *
            (train[i].label ? 1 : -1) *
            (train[i][best.axis] >= best.t ? 1 : -1) *
            best.polarity,
        ),
    );
    const sum = weights.reduce((a, b) => a + b, 0);
    weights = weights.map((w) => w / sum);
    if (best.err < 1e-9) break;
  }
  return (x, y) =>
    stumps.length
      ? stumps.reduce(
          (s, p) =>
            s +
            p.alpha * ((p.axis === "x" ? x : y) >= p.t ? 1 : -1) * p.polarity,
          0,
        ) >= 0
        ? 1
        : 0
      : fallback;
}
function svm(train: Point[], C: number): Predict {
  let wx = 0,
    wy = 0,
    b = 0;
  for (let epoch = 0; epoch < 1200; epoch++) {
    let gx = wx,
      gy = wy,
      gb = 0;
    for (const p of train) {
      const y = p.label ? 1 : -1;
      if (y * (wx * p.x + wy * p.y + b) < 1) {
        gx -= (C * y * p.x) / train.length;
        gy -= (C * y * p.y) / train.length;
        gb -= (C * y) / train.length;
      }
    }
    const rate = 0.08 / (1 + epoch * 0.004);
    wx -= rate * gx;
    wy -= rate * gy;
    b -= rate * gb;
  }
  return (x, y) => (wx * x + wy * y + b >= 0 ? 1 : 0);
}
function kernel(train: Point[], gamma: number): Predict {
  const alpha = Array(train.length).fill(0);
  for (let epoch = 0; epoch < 12; epoch++)
    for (let i = 0; i < train.length; i++) {
      const p = train[i],
        score = train.reduce(
          (sum, q, j) =>
            sum +
            alpha[j] *
              (q.label ? 1 : -1) *
              Math.exp(-gamma * distance(q, p.x, p.y)),
          0,
        );
      if ((p.label ? 1 : -1) * score <= 0) alpha[i]++;
    }
  return (x, y) =>
    train.reduce(
      (s, p, i) =>
        s +
        alpha[i] * (p.label ? 1 : -1) * Math.exp(-gamma * distance(p, x, y)),
      0,
    ) >= 0
      ? 1
      : 0;
}
function bayes(train: Point[], smoothing: number): Predict {
  const classes = [0, 1].map((label) => {
    const pts = train.filter((p) => p.label === label),
      m = (axis: "x" | "y") =>
        pts.reduce((s, p) => s + p[axis], 0) / pts.length,
      mx = m("x"),
      my = m("y"),
      vx =
        pts.reduce((s, p) => s + (p.x - mx) ** 2, 0) / pts.length + smoothing,
      vy =
        pts.reduce((s, p) => s + (p.y - my) ** 2, 0) / pts.length + smoothing;
    return { mx, my, vx, vy, prior: pts.length / train.length };
  });
  return (x, y) => {
    const v = classes.map(
      (c) =>
        Math.log(c.prior) -
        0.5 *
          (Math.log(c.vx) +
            (x - c.mx) ** 2 / c.vx +
            Math.log(c.vy) +
            (y - c.my) ** 2 / c.vy),
    );
    return v[1] >= v[0] ? 1 : 0;
  };
}
function model(name: string, train: Point[], v: number[]): Predict {
  switch (name) {
    case "k-nearest neighbors":
      return knn(train, v[0] || 5);
    case "Decision tree": {
      const fitted = tree(train, 4);
      return (x, y) => treePredict(fitted, x, y);
    }
    case "Random forest":
      return ensemble(train, v[0] || 7, v[1] || 4, true);
    case "Bagging":
      return ensemble(train, v[0] || 7, v[1] || 4, false);
    case "Boosting":
      return boosting(train, v[0] || 8);
    case "Linear SVM":
      return svm(train, v[0] || 1);
    case "RBF kernel perceptron":
      return kernel(train, v[0] || 1);
    default:
      return bayes(train, v[0] || 0.1);
  }
}
// Train each model once; predictions are then reused across the plot and metrics.
function build(
  id: number,
  train: Point[],
  v: number[],
  option: string,
): Predict {
  if (id === 0) return knn(train, v[0]);
  if (id === 1 || id === 2) {
    const t = tree(train, v[0]);
    return (x, y) => treePredict(t, x, y);
  }
  if (id === 3) return ensemble(train, v[0], v[1], true);
  if (id === 4) return ensemble(train, v[0], v[1], false);
  if (id === 5) return boosting(train, v[0]);
  if (id === 6) return svm(train, v[0]);
  if (id === 7) return kernel(train, v[0]);
  if (id === 8) return bayes(train, v[0]);
  if (option === "Decision tree") {
    const t = tree(train, 4);
    return (x, y) => treePredict(t, x, y);
  }
  return model(option, train, []);
}
function Visual({
  train,
  predict,
  query,
  k,
}: {
  train: Point[];
  predict: Predict;
  query?: { x: number; y: number };
  k?: number;
}) {
  const left = 48,
    top = 20,
    size = 280,
    n = 24,
    sx = (x: number) => left + ((x + 2) / 4) * size,
    sy = (y: number) => top + ((2 - y) / 4) * size;
  const neighbors = query && k ? nearest(train, k, query.x, query.y) : [];
  return (
    <>
      <svg
        className="foundation-plot"
        viewBox="0 0 350 335"
        role="img"
        aria-label="Decision regions with training examples; circles represent class 0 and squares represent class 1."
      >
        <defs>
          <clipPath id="classical-clip">
            <rect x={left} y={top} width={size} height={size} />
          </clipPath>
        </defs>
        <g clipPath="url(#classical-clip)">
          {Array.from({ length: n * n }, (_, i) => {
            const col = i % n,
              row = Math.floor(i / n),
              x = -2 + ((col + 0.5) * 4) / n,
              y = 2 - ((row + 0.5) * 4) / n;
            return (
              <rect
                key={i}
                x={left + (col * size) / n}
                y={top + (row * size) / n}
                width={size / n + 0.15}
                height={size / n + 0.15}
                fill={predict(x, y) ? "#e28b58" : "#315d4a"}
                opacity=".16"
              />
            );
          })}
          {train.map((p, i) =>
            p.label ? (
              <rect
                key={i}
                x={sx(p.x) - 3.6}
                y={sy(p.y) - 3.6}
                width="7.2"
                height="7.2"
                fill="#d77645"
                stroke="#fff"
                strokeWidth="1"
              />
            ) : (
              <circle
                key={i}
                cx={sx(p.x)}
                cy={sy(p.y)}
                r="3.8"
                fill="#315d4a"
                stroke="#fff"
                strokeWidth="1"
              />
            ),
          )}
          {neighbors.map((p, i) => (
            <circle
              key={`n${i}`}
              cx={sx(p.x)}
              cy={sy(p.y)}
              r="7"
              fill="none"
              stroke="#486bb3"
              strokeWidth="1.4"
            />
          ))}
          {query && (
            <>
              <line
                x1={sx(query.x) - 7}
                x2={sx(query.x) + 7}
                y1={sy(query.y)}
                y2={sy(query.y)}
                stroke="#486bb3"
                strokeWidth="2"
              />
              <line
                x1={sx(query.x)}
                x2={sx(query.x)}
                y1={sy(query.y) - 7}
                y2={sy(query.y) + 7}
                stroke="#486bb3"
                strokeWidth="2"
              />
            </>
          )}
        </g>
        <text className="tick" x={left} y="320">
          −2
        </text>
        <text className="tick" x={left + size} y="320" textAnchor="end">
          2
        </text>
        <text className="tick" x="42" y="25" textAnchor="end">
          2
        </text>
        <text className="tick" x="42" y="300" textAnchor="end">
          −2
        </text>
      </svg>
      <div className="lab-axis">Feature x vs feature y</div>
      <div className="lab-legend">
        <span>
          <i style={{ background: "#315d4a" }} />
          Class 0 (circles)
        </span>
        <span>
          <i style={{ background: "#d77645" }} />
          Class 1 (squares)
        </span>
        {query && <span>Blue rings: nearest neighbors</span>}
      </div>
    </>
  );
}
export default function ClassicalLab() {
  const [selected, setSelected] = useState(0),
    [values, setValues] = useState(lessons[0].controls.map((c) => c.initial)),
    [option, setOption] = useState(lessons[0].options?.[0] || "");
  const lesson = lessons[selected];
  function select(i: number) {
    setSelected(i);
    setValues(lessons[i].controls.map((c) => c.initial));
    setOption(lessons[i].options?.[0] || "");
  }
  const train = useMemo(
      () => (selected === 9 ? sample(64, 923 + values[0] * 91) : base),
      [selected, values],
    ),
    held = useMemo(
      () => (selected === 9 ? sample(180, 716 + values[0] * 97) : test),
      [selected, values],
    ),
    predict = useMemo(
      () => build(selected, train, values, option),
      [selected, train, values, option],
    );
  const accuracy = (d: Point[]) =>
      d.filter((p) => predict(p.x, p.y) === p.label).length / d.length,
    query = selected === 0 ? { x: values[1], y: values[2] } : undefined;
  return (
    <section
      className="learning-section foundations-lab"
      aria-labelledby="classical-heading"
    >
      <div className="section-label">CHAPTER 06 · 10 INTERACTIVE LESSONS</div>
      <h1 id="classical-heading">Classical machine-learning models</h1>
      <p className="lab-intro">
        Explore how different algorithms turn examples into predictions.
      </p>
      <div className="lab-layout">
        <nav className="lesson-nav" aria-label="Classical model lessons">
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
            <div className="lab-chart">
              <Visual
                train={train}
                predict={predict}
                query={query}
                k={selected === 0 ? values[0] : undefined}
              />
              <p className="foundation-result" aria-live="polite">
                Training accuracy {(accuracy(train) * 100).toFixed(1)}% ·
                Held-out accuracy {(accuracy(held) * 100).toFixed(1)}%
                {query
                  ? ` · Query prediction: class ${predict(query.x, query.y)}`
                  : ""}
              </p>
              <p className="foundation-note">
                64 training points shown; accuracy also uses 180 separate test
                points from the same synthetic process. Some labels are noisy.
              </p>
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
          <LessonDetails chapter="classical" index={selected} />
        </article>
      </div>
    </section>
  );
}
