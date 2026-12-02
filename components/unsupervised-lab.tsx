"use client";
import { useMemo, useState } from "react";
import LessonDetails from "./lesson-details";
type Point = { x: number; y: number };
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
};
const lessons: Lesson[] = [
  {
    title: "k-means clustering",
    question: "How do points and centers form clusters?",
    idea: "k-means alternates between assigning points to the nearest center and moving each center to the mean of its assigned points.",
    challenge:
      "Change the number of centers and step through iterations. Watch the assignments and within-cluster error.",
    controls: [
      { label: "Clusters k", min: 2, max: 5, step: 1, initial: 3 },
      { label: "Iterations", min: 0, max: 15, step: 1, initial: 0 },
    ],
  },
  {
    title: "Choosing the number of clusters",
    question: "How can we compare different values of k?",
    idea: "Within-cluster squared error always tends to decrease as k increases. Silhouette compares each point's cohesion with separation from its nearest alternative cluster.",
    challenge:
      "Compare the error and silhouette for different k values. Do both metrics favor the same number?",
    controls: [{ label: "Clusters k", min: 2, max: 5, step: 1, initial: 3 }],
  },
  {
    title: "Hierarchical clustering",
    question: "How can clusters merge step by step?",
    idea: "Agglomerative clustering begins with one cluster per point. This example repeatedly merges the closest pair using average linkage.",
    challenge:
      "Reduce the number of clusters and observe which points join each group.",
    controls: [
      { label: "Remaining clusters", min: 2, max: 12, step: 1, initial: 6 },
    ],
  },
  {
    title: "DBSCAN",
    question: "How does density define a cluster?",
    idea: "DBSCAN connects core points that have enough neighbors within a radius; reachable border points join a cluster and other points are marked as noise.",
    challenge:
      "Adjust the radius and minimum neighbors. Watch clusters merge and noise appear.",
    controls: [
      { label: "Radius ε", min: 0.1, max: 2, step: 0.1, initial: 0.7 },
      { label: "Minimum neighbors", min: 2, max: 10, step: 1, initial: 4 },
    ],
  },
  {
    title: "Gaussian mixture models",
    question: "Can a point belong partially to more than one cluster?",
    idea: "A Gaussian mixture gives each point a probability of belonging to each component. Here expectation–maximization fits two spherical Gaussian components.",
    challenge:
      "Change the number of fitting iterations and inspect the selected point's component probabilities.",
    controls: [
      { label: "Fitting iterations", min: 0, max: 20, step: 1, initial: 0 },
      { label: "Selected point", min: 1, max: 45, step: 1, initial: 1 },
    ],
  },
  {
    title: "Principal component analysis",
    question: "Which direction preserves the most variation?",
    idea: "PCA finds orthogonal directions of maximum variance in centered data. The first principal component is the direction with the largest variance.",
    challenge:
      "Rotate the projection direction until its captured variance matches the first principal component.",
    controls: [
      {
        label: "Projection angle (degrees)",
        min: -90,
        max: 90,
        step: 1,
        initial: 0,
      },
    ],
  },
  {
    title: "Dimensionality reduction",
    question: "What information is lost when data is projected?",
    idea: "A projection compresses two-dimensional points onto one line. Points that are far apart in 2D can become close after projection.",
    challenge:
      "Rotate the projection. Compare the original distance between selected points with their projected distance.",
    controls: [
      {
        label: "Projection angle (degrees)",
        min: -90,
        max: 90,
        step: 1,
        initial: 0,
      },
      { label: "First point", min: 1, max: 45, step: 1, initial: 1 },
      { label: "Second point", min: 1, max: 45, step: 1, initial: 2 },
    ],
  },
  {
    title: "Anomaly detection",
    question: "Which points are unusually far from the center?",
    idea: "This simple detector marks points whose distance from the overall mean exceeds a chosen threshold. It is a distance-based demonstration, not a universal anomaly definition.",
    challenge:
      "Move the threshold and see which points are flagged. Would a single center work well for multiple clusters?",
    controls: [
      { label: "Distance threshold", min: 0.1, max: 4, step: 0.1, initial: 2 },
    ],
  },
  {
    title: "Association rules",
    question: "How often do items appear together?",
    idea: "Support is the fraction of baskets containing both items. Confidence is the fraction of baskets with the antecedent that also contain the consequent; lift compares confidence with the consequent's overall frequency.",
    challenge:
      "Change the rule direction and compare confidence and lift. Why can confidence change while support stays the same?",
    controls: [
      {
        label: "Rule direction (0: A→B, 1: B→A)",
        min: 0,
        max: 1,
        step: 1,
        initial: 0,
      },
      { label: "Baskets containing both", min: 0, max: 8, step: 1, initial: 6 },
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
const r = rng(7842),
  centers = [
    [-1.4, -1],
    [1.3, -0.8],
    [0.15, 1.3],
  ],
  data: Point[] = Array.from({ length: 45 }, (_, i) => {
    let c = centers[i % 3];
    return {
      x: c[0] + (r() + r() + r() - 1.5) * 0.85,
      y: c[1] + (r() + r() + r() - 1.5) * 0.85,
    };
  });
const d = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y),
  fmt = (v: number) => (Number.isFinite(v) ? v.toFixed(2) : "undefined");
function kmeans(k: number, steps: number) {
  let c = Array.from({ length: k }, (_, i) => ({
    ...data[Math.floor((i * data.length) / k)],
  }));
  let labels: number[] = [];
  for (let it = 0; it <= steps; it++) {
    labels = data.map((p) =>
      c.reduce((best, q, i) => (d(p, q) < d(p, c[best]) ? i : best), 0),
    );
    if (it === steps) break;
    c = c.map((old, j) => {
      const group = data.filter((_, i) => labels[i] === j);
      return group.length
        ? {
            x: group.reduce((s, p) => s + p.x, 0) / group.length,
            y: group.reduce((s, p) => s + p.y, 0) / group.length,
          }
        : old;
    });
  }
  return {
    labels,
    centers: c,
    error: data.reduce((s, p, i) => s + d(p, c[labels[i]]) ** 2, 0),
  };
}
function silhouette(labels: number[]) {
  return (
    data.reduce((s, p, i) => {
      const own = data.filter((_, j) => labels[j] === labels[i] && j !== i);
      if (!own.length) return s;
      const a = own.reduce((x, q) => x + d(p, q), 0) / own.length;
      const other = [...new Set(labels)]
        .filter((l) => l !== labels[i])
        .map((l) => {
          const group = data.filter((_, j) => labels[j] === l);
          return group.reduce((x, q) => x + d(p, q), 0) / group.length;
        });
      const b = Math.min(...other);
      return s + (other.length ? (b - a) / Math.max(a, b) : 0);
    }, 0) / data.length
  );
}
function hierarchical(k: number) {
  let groups = data.map((_, i) => [i]);
  while (groups.length > k) {
    let best = Infinity,
      bi = 0,
      bj = 1;
    for (let i = 0; i < groups.length; i++)
      for (let j = i + 1; j < groups.length; j++) {
        const score =
          groups[i].reduce(
            (s, a) =>
              s + groups[j].reduce((t, b) => t + d(data[a], data[b]), 0),
            0,
          ) /
          (groups[i].length * groups[j].length);
        if (score < best) {
          best = score;
          bi = i;
          bj = j;
        }
      }
    groups[bi] = groups[bi].concat(groups[bj]);
    groups.splice(bj, 1);
  }
  const labels = Array(data.length).fill(0);
  groups.forEach((g, i) => g.forEach((p) => (labels[p] = i)));
  return labels;
}
function dbscan(eps: number, min: number) {
  const labels = Array(data.length).fill(-2),
    neighbors = (i: number) =>
      data.map((p, j) => (d(p, data[i]) <= eps ? j : -1)).filter((j) => j >= 0);
  let cluster = 0;
  for (let i = 0; i < data.length; i++) {
    if (labels[i] !== -2) continue;
    const near = neighbors(i);
    if (near.length < min) {
      labels[i] = -1;
      continue;
    }
    labels[i] = cluster;
    const queue = [...near];
    for (let q = 0; q < queue.length; q++) {
      const j = queue[q];
      if (labels[j] === -1) labels[j] = cluster;
      if (labels[j] !== -2) continue;
      labels[j] = cluster;
      const more = neighbors(j);
      if (more.length >= min)
        for (const n of more) if (!queue.includes(n)) queue.push(n);
    }
    cluster++;
  }
  return { labels, cluster };
}
function mixture(iter: number) {
  let means = [{ ...data[0] }, { ...data[1] }],
    variance = [1, 1],
    weights = [0.5, 0.5];
  const prob = (p: Point, j: number) =>
    (weights[j] * Math.exp(-(d(p, means[j]) ** 2) / (2 * variance[j]))) /
    (2 * Math.PI * variance[j]);
  let resp: number[][] = [];
  for (let it = 0; it <= iter; it++) {
    resp = data.map((p) => {
      const a = prob(p, 0),
        b = prob(p, 1),
        sum = a + b;
      return sum ? [a / sum, b / sum] : [0.5, 0.5];
    });
    if (it === iter) break;
    for (let j = 0; j < 2; j++) {
      let total = resp.reduce((s, q) => s + q[j], 0);
      if (total < 1e-9) continue;
      means[j] = {
        x: data.reduce((s, p, i) => s + resp[i][j] * p.x, 0) / total,
        y: data.reduce((s, p, i) => s + resp[i][j] * p.y, 0) / total,
      };
      variance[j] = Math.max(
        0.01,
        data.reduce((s, p, i) => s + resp[i][j] * d(p, means[j]) ** 2, 0) /
          (2 * total),
      );
      weights[j] = total / data.length;
    }
  }
  return { resp, means };
}
function pca() {
  const mx = data.reduce((s, p) => s + p.x, 0) / data.length,
    my = data.reduce((s, p) => s + p.y, 0) / data.length,
    xx = data.reduce((s, p) => s + (p.x - mx) ** 2, 0) / data.length,
    yy = data.reduce((s, p) => s + (p.y - my) ** 2, 0) / data.length,
    xy = data.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0) / data.length;
  return { mx, my, xx, yy, xy, angle: 0.5 * Math.atan2(2 * xy, xx - yy) };
}
const colors = [
  "#315d4a",
  "#d77645",
  "#486bb3",
  "#8f61a2",
  "#b59a2c",
  "#398c86",
  "#a85e76",
  "#6d729b",
  "#8c703f",
  "#648b46",
  "#92718f",
  "#59869e",
];
function Plot({
  labels,
  marks,
  lines,
}: {
  labels: number[];
  marks?: Point[];
  lines?: Point[][];
}) {
  const sx = (x: number) => 40 + (x + 3) * 48,
    sy = (y: number) => 310 - (y + 3) * 48;
  return (
    <>
      <svg
        className="foundation-plot"
        viewBox="0 0 370 340"
        role="img"
        aria-label="Scatterplot of data points with current assignments"
      >
        <defs>
          <clipPath id="unsupervised-clip">
            <rect x="40" y="22" width="288" height="288" />
          </clipPath>
        </defs>
        {[-2, 0, 2].map((n) => (
          <g key={n}>
            <line
              className="grid-line"
              x1="40"
              x2="328"
              y1={sy(n)}
              y2={sy(n)}
            />
            <text className="tick" x="33" y={sy(n) + 4} textAnchor="end">
              {n}
            </text>
            <text className="tick" x={sx(n)} y="330" textAnchor="middle">
              {n}
            </text>
          </g>
        ))}
        <g clipPath="url(#unsupervised-clip)">
          {lines?.map((l, i) => (
            <polyline
              key={i}
              fill="none"
              stroke="#486bb3"
              strokeWidth="2"
              points={l.map((p) => `${sx(p.x)},${sy(p.y)}`).join(" ")}
            />
          ))}
          {data.map((p, i) => (
            <circle
              key={i}
              cx={sx(p.x)}
              cy={sy(p.y)}
              r="4.5"
              fill={
                labels[i] < 0 ? "#a4aea8" : colors[labels[i] % colors.length]
              }
              stroke="#fff"
              strokeWidth="1"
            />
          ))}
          {marks?.map((p, i) => (
            <g key={i} stroke="#1c355f" strokeWidth="2">
              <line
                x1={sx(p.x) - 6}
                x2={sx(p.x) + 6}
                y1={sy(p.y)}
                y2={sy(p.y)}
              />
              <line
                x1={sx(p.x)}
                x2={sx(p.x)}
                y1={sy(p.y) - 6}
                y2={sy(p.y) + 6}
              />
            </g>
          ))}
        </g>
      </svg>
      <div className="lab-axis">Feature x vs feature y</div>
    </>
  );
}
function Example({ id, v }: { id: number; v: number[] }) {
  const [a, b, c] = v;
  if (id === 0 || id === 1) {
    const result = kmeans(a, id === 0 ? b : 15);
    return (
      <>
        <Plot labels={result.labels} marks={result.centers} />
        <p className="foundation-result">
          Within-cluster squared error: {fmt(result.error)}
          {id === 1
            ? ` · Mean silhouette: ${fmt(silhouette(result.labels))}`
            : ""}
        </p>
        <p className="foundation-note">
          Crosses mark centers. Initialization is deterministic; empty clusters
          keep their previous center.
        </p>
      </>
    );
  }
  if (id === 2) {
    let labels = hierarchical(a);
    return (
      <>
        <Plot labels={labels} />
        <p className="foundation-result">
          {a} clusters · Average-linkage distance
        </p>
      </>
    );
  }
  if (id === 3) {
    let result = dbscan(a, b);
    return (
      <>
        <Plot labels={result.labels} />
        <p className="foundation-result">
          Clusters {result.cluster} · Noise points{" "}
          {result.labels.filter((x) => x < 0).length}
        </p>
        <p className="foundation-note">
          The point itself counts toward its minimum-neighbor requirement; gray
          points are noise.
        </p>
      </>
    );
  }
  if (id === 4) {
    let result = mixture(a),
      p = result.resp[b - 1];
    return (
      <>
        <Plot
          labels={result.resp.map((q) => (q[0] >= q[1] ? 0 : 1))}
          marks={[...result.means, data[b - 1]]}
        />
        <p className="foundation-result">
          Point {b}: component 1 {fmt(p[0])} · component 2 {fmt(p[1])}
        </p>
        <p className="foundation-note">
          Colors show the most probable component; crosses show component
          centers and the selected point.
        </p>
      </>
    );
  }
  if (id === 5 || id === 6) {
    let p = pca(),
      theta = (a * Math.PI) / 180,
      ux = Math.cos(theta),
      uy = Math.sin(theta),
      line = [
        { x: p.mx - 4 * ux, y: p.my - 4 * uy },
        { x: p.mx + 4 * ux, y: p.my + 4 * uy },
      ],
      variance = p.xx * ux * ux + 2 * p.xy * ux * uy + p.yy * uy * uy,
      max = (p.xx + p.yy + Math.hypot(p.xx - p.yy, 2 * p.xy)) / 2;
    if (id === 5)
      return (
        <>
          <Plot
            labels={data.map(() => 0)}
            lines={[line]}
            marks={[{ x: p.mx, y: p.my }]}
          />
          <p className="foundation-result">
            Selected direction variance {fmt(variance)} · Maximum PCA variance{" "}
            {fmt(max)} · PCA angle {fmt((p.angle * 180) / Math.PI)}°
          </p>
        </>
      );
    let p1 = data[b - 1],
      p2 = data[c - 1],
      projected = Math.abs((p1.x - p2.x) * ux + (p1.y - p2.y) * uy);
    return (
      <>
        <Plot labels={data.map(() => 0)} lines={[line]} marks={[p1, p2]} />
        <p className="foundation-result">
          Original distance {fmt(d(p1, p2))} · Projected distance{" "}
          {fmt(projected)}
        </p>
      </>
    );
  }
  if (id === 7) {
    let p = pca(),
      center = { x: p.mx, y: p.my },
      labels = data.map((q) => (d(q, center) > a ? 1 : 0));
    return (
      <>
        <Plot labels={labels} marks={[center]} />
        <p className="foundation-result">
          Flagged {labels.filter((x) => x === 1).length} of {data.length} points
        </p>
        <p className="foundation-note">
          Orange indicates distance greater than {fmt(a)}; cross marks the
          overall mean.
        </p>
      </>
    );
  }
  const both = b,
    A = 12,
    B = 8,
    total = 20,
    antecedent = a ? B : A,
    consequent = a ? A : B,
    support = both / total,
    confidence = both / antecedent,
    lift = confidence / (consequent / total);
  return (
    <>
      <div className="role-summary">
        <div>
          <small>BASKETS WITH A</small>
          <strong>
            {A} of {total}
          </strong>
        </div>
        <div>
          <small>BASKETS WITH B</small>
          <strong>
            {B} of {total}
          </strong>
        </div>
      </div>
      <p className="foundation-result">
        Rule {a ? "B → A" : "A → B"} · Both {both} · Support {fmt(support)} ·
        Confidence {fmt(confidence)} · Lift {fmt(lift)}
      </p>
      <p className="foundation-note">
        Both items occur in {both} of 20 baskets. A occurs in 12 baskets and B
        in 8; the remaining baskets contain neither.
      </p>
    </>
  );
}
export default function UnsupervisedLab() {
  const [selected, setSelected] = useState(0),
    [values, setValues] = useState(lessons[0].controls.map((c) => c.initial));
  const lesson = lessons[selected];
  function select(i: number) {
    setSelected(i);
    setValues(lessons[i].controls.map((c) => c.initial));
  }
  const view = useMemo(
    () => <Example id={selected} v={values} />,
    [selected, values],
  );
  return (
    <section
      className="learning-section foundations-lab"
      aria-labelledby="unsupervised-heading"
    >
      <div className="section-label">CHAPTER 07 · 9 INTERACTIVE LESSONS</div>
      <h1 id="unsupervised-heading">Unsupervised learning</h1>
      <p className="lab-intro">
        Explore structure and patterns without target labels.
      </p>
      <div className="lab-layout">
        <nav className="lesson-nav" aria-label="Unsupervised lessons">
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
              {view}
            </div>
            <div className="lab-controls">
              <h3>Try it yourself</h3>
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
                onClick={() => setValues(lesson.controls.map((c) => c.initial))}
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
          <LessonDetails chapter="unsupervised" index={selected} />
        </article>
      </div>
    </section>
  );
}
