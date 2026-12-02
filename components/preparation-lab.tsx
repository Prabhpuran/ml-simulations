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
    title: "Missing values",
    question: "What should we do when some values are absent?",
    idea: "Dropping rows discards observations. Mean and median imputation fill gaps using observed values, but they do not recover the true missing values. Learn imputation statistics from training data only.",
    challenge:
      "Compare dropping rows with mean and median imputation. Change the observed extreme value and notice which fill is affected most.",
    options: [
      "Drop rows",
      "Mean imputation",
      "Median imputation",
      "Fill with zero",
    ],
    optionLabel: "Strategy",
    controls: [
      {
        label: "Largest observed value",
        min: 8,
        max: 30,
        step: 1,
        initial: 12,
      },
    ],
  },
  {
    title: "Outliers and robust methods",
    question: "How much can one unusual observation change a summary?",
    idea: "The mean uses every magnitude and is sensitive to extremes. The median depends on rank and is more resistant. An outlier can be a valid observation or a data error; investigate before removing it.",
    challenge:
      "Move the final observation far away. Compare how the mean and median move.",
    controls: [
      { label: "Final observation", min: 0, max: 50, step: 1, initial: 10 },
    ],
  },
  {
    title: "Scaling and normalization",
    question: "Why can a large-scale feature dominate distance?",
    idea: "Euclidean distance combines numerical differences in each dimension. Standardization subtracts each training-feature mean and divides by its standard deviation, putting features on comparable scales.",
    challenge:
      "Switch between raw and standardized values. Which neighbor is closest to the query in each view?",
    options: ["Raw values", "Standardized"],
    optionLabel: "Representation",
    controls: [
      {
        label: "Query income ($1,000s)",
        min: 20,
        max: 100,
        step: 1,
        initial: 60,
      },
      { label: "Query age (years)", min: 20, max: 70, step: 1, initial: 40 },
    ],
  },
  {
    title: "Categorical encoding",
    question: "How can categories be represented as numbers?",
    idea: "One-hot encoding uses a separate indicator for each category. Integer codes are compact, but they can suggest an arbitrary order or distance that may not suit nominal categories.",
    challenge:
      "Compare the encoded rows. What relationship might a model wrongly infer from the integer codes?",
    options: ["One-hot encoding", "Integer codes"],
    optionLabel: "Encoding",
    controls: [
      { label: "Selected example", min: 1, max: 6, step: 1, initial: 1 },
    ],
  },
  {
    title: "Feature engineering",
    question: "Can a new feature make a simple model more expressive?",
    idea: "A straight-line model in x cannot represent a curved relationship. Adding x² as an input lets a linear model in the features represent a parabola in the original input.",
    challenge:
      "Switch on the squared feature and increase the curvature. Compare prediction errors.",
    options: ["x only", "x and x²"],
    optionLabel: "Model features",
    controls: [
      { label: "True curvature", min: 0, max: 2, step: 0.1, initial: 1 },
    ],
  },
  {
    title: "Feature selection",
    question: "What happens when a model uses an irrelevant feature?",
    idea: "An unrelated feature can appear useful by chance in a small training set. The model may fit that coincidence and perform worse on unseen data. Results vary by sample.",
    challenge:
      "Change the sample sequence. Compare the training and test errors with and without the irrelevant feature.",
    options: ["Signal only", "Signal + noise feature"],
    optionLabel: "Features used",
    controls: [
      { label: "Training examples", min: 6, max: 30, step: 1, initial: 8 },
      { label: "Sample sequence", min: 1, max: 25, step: 1, initial: 3 },
    ],
  },
  {
    title: "Class imbalance",
    question: "Why can accuracy be misleading for rare classes?",
    idea: "When positives are rare, predicting the majority class often gives high accuracy but may miss most positives. Precision and recall reveal different aspects of those mistakes.",
    challenge:
      "Lower the positive rate, then change the threshold. Compare accuracy with positive-class recall.",
    controls: [
      {
        label: "Positive examples (out of 100)",
        min: 5,
        max: 50,
        step: 1,
        initial: 10,
      },
      {
        label: "Prediction threshold",
        min: 0,
        max: 1,
        step: 0.05,
        initial: 0.5,
      },
    ],
  },
  {
    title: "Data augmentation",
    question: "How do transformations create training examples?",
    idea: "Augmentation applies label-preserving transformations when those transformations make sense for the task. A flip may be appropriate for some objects but can change the label for text or direction-sensitive images.",
    challenge:
      "Try a flip and a rotation. Compare the transformed shape to the original and consider whether its label would remain valid.",
    options: ["Original", "Horizontal flip", "Rotate"],
    optionLabel: "Transformation",
    controls: [
      {
        label: "Rotation angle (degrees)",
        min: -90,
        max: 90,
        step: 5,
        initial: 30,
      },
    ],
  },
  {
    title: "Distribution shift",
    question: "What happens when incoming data changes?",
    idea: "A model is evaluated on data from its original environment, then on shifted inputs. A fixed decision boundary can become less accurate when the relationship between features and labels changes.",
    challenge:
      "Move the incoming data while keeping the decision boundary fixed. Compare original and shifted accuracy.",
    controls: [
      {
        label: "Shift in positive class",
        min: -3,
        max: 2,
        step: 0.1,
        initial: 0,
      },
      { label: "Decision threshold", min: -1, max: 3, step: 0.1, initial: 1 },
    ],
  },
];
const green = "#315d4a",
  orange = "#d77645",
  blue = "#486bb3",
  purple = "#8f61a2",
  gray = "#91a298";
const fmt = (x: number) => (Number.isFinite(x) ? x.toFixed(2) : "—");
const mean = (x: number[]) => x.reduce((s, n) => s + n, 0) / x.length;
const median = (x: number[]) => {
  const v = [...x].sort((a, b) => a - b),
    m = Math.floor(v.length / 2);
  return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
};
function rand(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return (s + 0.5) / 4294967296;
  };
}
function normal(r: () => number) {
  return Math.sqrt(-2 * Math.log(r())) * Math.cos(2 * Math.PI * r());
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
          <clipPath id="prep-clip">
            <rect x="50" y="40" width="480" height="220" />
          </clipPath>
        </defs>
        {Array.from({ length: 5 }, (_, i) => {
          let y = ymin + (i * (ymax - ymin)) / 4;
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
        <g clipPath="url(#prep-clip)">
          {series.map((s, i) => (
            <g key={i}>
              {s.dots ? (
                s.points.map((p, j) => (
                  <circle
                    key={j}
                    cx={sx(p.x)}
                    cy={sy(p.y)}
                    r="5"
                    fill={s.color}
                  />
                ))
              ) : (
                <polyline
                  fill="none"
                  stroke={s.color}
                  strokeWidth="2.5"
                  points={s.points
                    .map((p) => `${sx(p.x)},${sy(p.y)}`)
                    .join(" ")}
                />
              )}
            </g>
          ))}
        </g>
        <text className="tick" x="50" y="282">
          {Number(xmin.toFixed(1))}
        </text>
        <text className="tick" x="530" y="282" textAnchor="end">
          {Number(xmax.toFixed(1))}
        </text>
      </svg>
      <div className="lab-axis">{axis}</div>
      <div className="lab-legend">
        {series
          .filter((s) => s.name)
          .map((s, i) => (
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
  rows: (number | string)[][];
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
function linear(x: number[], y: number[]) {
  const mx = mean(x),
    my = mean(y),
    b =
      x.reduce((s, v, i) => s + (v - mx) * (y[i] - my), 0) /
      x.reduce((s, v) => s + (v - mx) ** 2, 0);
  return { b, a: my - b * mx };
}
function mse(y: number[], p: number[]) {
  return mean(y.map((v, i) => (v - p[i]) ** 2));
}
function content(id: number, v: number[], option: string) {
  const [a, b] = v;
  if (id === 0) {
    const original: (number | null)[] = [4, 5, null, 7, 8, null, a],
      observed = original.filter((x): x is number => x !== null),
      fill =
        option === "Mean imputation"
          ? mean(observed)
          : option === "Median imputation"
            ? median(observed)
            : 0,
      processed =
        option === "Drop rows"
          ? observed
          : original.map((x) => (x === null ? fill : x));
    return (
      <>
        <Table
          headers={["Row", "Original value", "After preparation"]}
          rows={original.map((x, i) => [
            i + 1,
            x ?? "Missing",
            x === null ? (option === "Drop rows" ? "Dropped" : fmt(fill)) : x,
          ])}
        />
        <p className="foundation-result">
          Rows retained: {processed.length} · Prepared mean:{" "}
          {fmt(mean(processed))} · Observed median: {fmt(median(observed))}
        </p>
      </>
    );
  }
  if (id === 1) {
    const values = [4, 5, 6, 6, 7, 8, a],
      avg = mean(values),
      med = median(values);
    return (
      <>
        <Plot
          domain={[0, 8, 0, 52]}
          axis="Observation number vs value"
          series={[
            {
              name: "Observations",
              color: green,
              dots: true,
              points: values.map((y, i) => ({ x: i + 1, y })),
            },
            {
              name: "Mean",
              color: orange,
              points: [
                { x: 0, y: avg },
                { x: 8, y: avg },
              ],
            },
            {
              name: "Median",
              color: blue,
              points: [
                { x: 0, y: med },
                { x: 8, y: med },
              ],
            },
          ]}
        />
        <p className="foundation-result">
          Mean {fmt(avg)} · Median {fmt(med)}
        </p>
      </>
    );
  }
  if (id === 2) {
    const data = [
        { name: "A", income: 40, age: 60 },
        { name: "B", income: 68, age: 25 },
        { name: "C", income: 90, age: 47 },
      ],
      si = Math.sqrt(
        mean(
          data.map((p) => (p.income - mean(data.map((q) => q.income))) ** 2),
        ),
      ),
      sa = Math.sqrt(
        mean(data.map((p) => (p.age - mean(data.map((q) => q.age))) ** 2)),
      ),
      scaled = option === "Standardized",
      distances = data
        .map((p) => ({
          name: p.name,
          d: Math.hypot(
            (p.income - a) / (scaled ? si : 1),
            (p.age - b) / (scaled ? sa : 1),
          ),
        }))
        .sort((x, y) => x.d - y.d);
    return (
      <>
        <Table
          headers={["Example", "Income ($1,000s)", "Age", "Distance to query"]}
          rows={data.map((p) => [
            p.name,
            p.income,
            p.age,
            fmt(distances.find((d) => d.name === p.name)!.d),
          ])}
        />
        <p className="foundation-result">
          Query: income {a}, age {b} · Closest: {distances[0].name}
        </p>
        <p className="foundation-note">
          {scaled
            ? `Training standard deviations: income ${fmt(si)}, age ${fmt(sa)}. Query and examples use the same training statistics.`
            : "Raw distance mixes units: $1,000s and years."}
        </p>
      </>
    );
  }
  if (id === 3) {
    const categories = ["Red", "Blue", "Green", "Red", "Green", "Blue"],
      order = ["Red", "Blue", "Green"];
    const rows = categories.map((cat, i) =>
      option === "One-hot encoding"
        ? [
            `${i + 1}${i + 1 === a ? " (selected)" : ""}`,
            cat,
            ...order.map((x) => (x === cat ? 1 : 0)),
          ]
        : [
            `${i + 1}${i + 1 === a ? " (selected)" : ""}`,
            cat,
            order.indexOf(cat),
          ],
    );
    return (
      <>
        <Table
          headers={
            option === "One-hot encoding"
              ? ["Example", "Category", ...order]
              : ["Example", "Category", "Integer code"]
          }
          rows={rows}
        />
        <p className="foundation-result">
          Selected category: {categories[a - 1]}
        </p>
        <p className="foundation-note">
          These colors are nominal categories; no intrinsic ranking is implied.
        </p>
      </>
    );
  }
  if (id === 4) {
    const x = Array.from({ length: 13 }, (_, i) => -2 + i / 3),
      y = x.map((t) => a * t * t),
      fit = linear(x, y),
      pred = (t: number) =>
        option === "x only" ? fit.a + fit.b * t : a * t * t,
      pts = Array.from({ length: 100 }, (_, i) => {
        let x = -2 + (4 * i) / 99;
        return { x, y: pred(x) };
      });
    return (
      <>
        <Plot
          domain={[-2, 2, -1, 9]}
          axis="Input x vs output y"
          series={[
            {
              name: "Data",
              color: green,
              dots: true,
              points: x.map((x, i) => ({ x, y: y[i] })),
            },
            { name: "Model prediction", color: orange, points: pts },
          ]}
        />
        <p className="foundation-result">
          Training MSE: {fmt(mse(y, x.map(pred)))} ·{" "}
          {option === "x only"
            ? `Prediction = ${fmt(fit.a)} + ${fmt(fit.b)}x`
            : `Prediction = ${fmt(a)}x²`}
        </p>
        <p className="foundation-note">
          The example data is noiseless and symmetric; the x² coefficient is
          fitted to this data.
        </p>
      </>
    );
  }
  if (id === 5) {
    const r = rand(539 + b),
      train = Array.from({ length: a }, () => ({
        x: normal(r),
        z: normal(r),
        e: normal(r) * 0.9,
      })),
      test = Array.from({ length: 100 }, () => ({
        x: normal(r),
        z: normal(r),
        e: normal(r) * 0.9,
      }));
    const mx = mean(train.map((p) => p.x)),
      mz = mean(train.map((p) => p.z)),
      my = mean(train.map((p) => 2 * p.x + p.e));
    let xx = 0,
      zz = 0,
      xz = 0,
      xy = 0,
      zy = 0;
    for (const p of train) {
      const x = p.x - mx,
        z = p.z - mz,
        y = 2 * p.x + p.e - my;
      xx += x * x;
      zz += z * z;
      xz += x * z;
      xy += x * y;
      zy += z * y;
    }
    const bz =
        option === "Signal + noise feature"
          ? (zy * xx - xy * xz) / (xx * zz - xz * xz)
          : 0,
      bx = (xy - bz * xz) / xx,
      intercept = my - bx * mx - bz * mz,
      loss = (d: typeof train) =>
        mean(
          d.map(
            (p) => (intercept + bx * p.x + bz * p.z - (2 * p.x + p.e)) ** 2,
          ),
        );
    return (
      <>
        <Plot
          domain={[-3, 3, -7, 7]}
          axis="Signal feature vs target"
          series={[
            {
              name: "Training examples",
              color: green,
              dots: true,
              points: train.map((p) => ({ x: p.x, y: 2 * p.x + p.e })),
            },
            {
              name: "Model prediction at noise = 0",
              color: orange,
              points: [
                { x: -3, y: intercept - 3 * bx },
                { x: 3, y: intercept + 3 * bx },
              ],
            },
          ]}
        />
        <p className="foundation-result">
          Training MSE {fmt(loss(train))} · Held-out test MSE {fmt(loss(test))}{" "}
          · Noise coefficient {fmt(bz)}
        </p>
        <p className="foundation-note">
          Both sets are generated independently from the same process; the extra
          feature has no true effect.
        </p>
      </>
    );
  }
  if (id === 6) {
    let tp = 0,
      fp = 0,
      tn = 0,
      fn = 0;
    for (let i = 0; i < 100; i++) {
      const positive = i < a,
        rank = positive
          ? i / Math.max(1, a - 1)
          : (i - a) / Math.max(1, 99 - a),
        score = positive ? 0.25 + 0.7 * rank : 0.05 + 0.7 * rank,
        pred = score >= b;
      if (positive && pred) tp++;
      else if (positive) fn++;
      else if (pred) fp++;
      else tn++;
    }
    return (
      <>
        <Table
          headers={["Actual / predicted", "Positive", "Negative"]}
          rows={[
            ["Positive", tp, fn],
            ["Negative", fp, tn],
          ]}
        />
        <p className="foundation-result">
          Accuracy {fmt((tp + tn) / 100)} · Precision{" "}
          {tp + fp ? fmt(tp / (tp + fp)) : "undefined"} · Recall{" "}
          {tp + fn ? fmt(tp / (tp + fn)) : "undefined"}
        </p>
        <p className="foundation-note">
          A fixed synthetic score distribution is used; this experiment changes
          the threshold and class proportions, not model training.
        </p>
      </>
    );
  }
  if (id === 7) {
    const original = [
        { x: -1.2, y: -1 },
        { x: -1.2, y: 1 },
        { x: 0.7, y: 1 },
        { x: 0.7, y: 0.4 },
        { x: -0.5, y: 0.4 },
        { x: -0.5, y: -1 },
        { x: -1.2, y: -1 },
      ],
      r = (a * Math.PI) / 180,
      transformed = original.map((p) =>
        option === "Horizontal flip"
          ? { x: -p.x, y: p.y }
          : option === "Rotate"
            ? {
                x: p.x * Math.cos(r) - p.y * Math.sin(r),
                y: p.x * Math.sin(r) + p.y * Math.cos(r),
              }
            : p,
      );
    return (
      <>
        <Plot
          domain={[-2.5, 2.5, -2.5, 2.5]}
          axis="Shape coordinates"
          series={[
            { name: "Original", color: green, points: original },
            { name: "Transformed", color: orange, points: transformed },
          ]}
        />
        <p className="foundation-result">
          Transformation: {option}
          {option === "Rotate" ? ` · ${a}°` : ""}
        </p>
        <p className="foundation-note">
          This is a geometric illustration; whether the label stays valid
          depends on the real task.
        </p>
      </>
    );
  }
  const r = rand(7432),
    negative = Array.from({ length: 80 }, () => normal(r) * 0.45),
    positive = Array.from({ length: 80 }, () => 2 + normal(r) * 0.45),
    base =
      (negative.filter((x) => x < b).length +
        positive.filter((x) => x >= b).length) /
      160,
    shifted =
      (negative.filter((x) => x < b).length +
        positive.filter((x) => x + a >= b).length) /
      160;
  const stacked = (arr: number[], y: number) =>
    arr.map((x, i) => ({ x, y: y + ((i % 5) - 2) * 0.08 }));
  return (
    <>
      <Plot
        domain={[-3, 5, -0.5, 1.5]}
        axis="Input feature vs class (0 or 1)"
        series={[
          {
            name: "Negative class",
            color: green,
            dots: true,
            points: stacked(negative, 0),
          },
          {
            name: "Incoming positive class",
            color: orange,
            dots: true,
            points: stacked(
              positive.map((x) => x + a),
              1,
            ),
          },
          {
            name: "Decision threshold",
            color: blue,
            points: [
              { x: b, y: -0.5 },
              { x: b, y: 1.5 },
            ],
          },
        ]}
      />
      <p className="foundation-result">
        Original accuracy {fmt(base)} · Shifted accuracy {fmt(shifted)}
      </p>
      <p className="foundation-note">
        The same positive examples are shifted; the negative class stays fixed.
        The model predicts positive at or above the threshold.
      </p>
    </>
  );
}
export default function PreparationLab() {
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
      aria-labelledby="preparation-heading"
    >
      <div className="section-label">CHAPTER 03 · 9 INTERACTIVE LESSONS</div>
      <h1 id="preparation-heading">Preparing data</h1>
      <p className="lab-intro">
        Explore how choices about data affect what a model sees and how it
        performs.
      </p>
      <div className="lab-layout">
        <nav className="lesson-nav" aria-label="Data preparation lessons">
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
              {content(selected, values, option)}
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
              {lesson.controls.map((control, i) => (
                <label key={control.label} className="lab-slider">
                  <span>
                    {control.label}
                    <output>{values[i]}</output>
                  </span>
                  <input
                    type="range"
                    disabled={selected === 7 && option !== "Rotate"}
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
          <LessonDetails chapter="preparation" index={selected} />
        </article>
      </div>
    </section>
  );
}
