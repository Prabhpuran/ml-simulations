"use client";
import { useState } from "react";
import LessonDetails from "./lesson-details";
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
    title: "Images as numbers",
    question: "How does an image become model input?",
    idea: "An image is a grid of pixels. Each pixel can contain red, green and blue channel values.",
    challenge:
      "Adjust the channels and see the resulting pixel and numeric representation.",
    controls: [
      { label: "Red", min: 0, max: 255, step: 5, initial: 180 },
      { label: "Green", min: 0, max: 255, step: 5, initial: 120 },
      { label: "Blue", min: 0, max: 255, step: 5, initial: 70 },
    ],
  },
  {
    title: "Convolution filters",
    question: "How can a filter detect patterns in pixels?",
    idea: "A convolution-style filter computes a weighted sum over neighboring pixels. Different kernels respond to different local patterns.",
    challenge:
      "Move the filter across the image and compare edge detection with averaging.",
    options: ["Vertical edge", "Average"],
    optionLabel: "Kernel",
    controls: [
      { label: "Column", min: 1, max: 3, step: 1, initial: 2 },
      { label: "Row", min: 1, max: 3, step: 1, initial: 2 },
    ],
  },
  {
    title: "CNN layers",
    question: "How does a convolutional network transform an image?",
    idea: "A simple convolutional pipeline applies a filter, an activation and pooling in sequence. Each stage changes the representation.",
    challenge: "Switch stages and compare the grid values.",
    options: ["Input", "Filtered", "ReLU", "Pooled"],
    optionLabel: "Stage",
    controls: [
      { label: "Filter strength", min: 0.5, max: 2, step: 0.1, initial: 1 },
    ],
  },
  {
    title: "Receptive fields",
    question: "Which input pixels influence a later activation?",
    idea: "Stacking local filters increases the region of the original input that can affect a later activation.",
    challenge:
      "Increase the layer count and see how the receptive field grows.",
    controls: [
      { label: "3×3 convolution layers", min: 1, max: 5, step: 1, initial: 1 },
    ],
  },
  {
    title: "Image augmentation",
    question: "How can image transformations add variety?",
    idea: "Augmentation changes training inputs in ways that should preserve the task label. Whether a transformation is valid depends on the task.",
    challenge:
      "Try the flip and rotation. Does the shape still represent the same label?",
    options: ["Original", "Horizontal flip", "Rotate"],
    optionLabel: "Transformation",
    controls: [
      { label: "Rotation angle", min: -90, max: 90, step: 5, initial: 30 },
    ],
  },
  {
    title: "Transfer learning",
    question: "What happens when a pretrained representation is reused?",
    idea: "Transfer learning reuses a representation learned on a source task for a target task. This diagram illustrates which layers are frozen or updated.",
    challenge:
      "Switch between freezing features and fine-tuning. Which parameters can change?",
    options: ["Frozen features", "Fine-tune all"],
    optionLabel: "Strategy",
    controls: [
      { label: "Feature layers", min: 1, max: 5, step: 1, initial: 3 },
    ],
  },
  {
    title: "Object detection",
    question: "How do confidence thresholds affect detected objects?",
    idea: "A detector proposes bounding boxes with class scores. A score threshold removes low-confidence predictions.",
    challenge: "Raise the threshold and observe which boxes remain.",
    controls: [
      {
        label: "Confidence threshold",
        min: 0,
        max: 1,
        step: 0.05,
        initial: 0.4,
      },
    ],
  },
  {
    title: "Image segmentation",
    question: "How does segmentation differ from whole-image classification?",
    idea: "Segmentation assigns a class to each pixel; image classification gives a label to the whole image.",
    challenge:
      "Move the threshold and compare the pixel mask with the whole-image label.",
    controls: [
      { label: "Pixel threshold", min: 0, max: 1, step: 0.05, initial: 0.5 },
    ],
  },
];
const base = [
  [0, 0, 0, 1, 1],
  [0, 0, 1, 1, 1],
  [0, 0, 1, 1, 1],
  [0, 0, 0, 1, 1],
  [0, 0, 0, 1, 1],
];
const fmt = (x: number) => x.toFixed(2);
function convolve(g: number[][], kernel: number[][]) {
  return Array.from({ length: g.length - 2 }, (_, y) =>
    Array.from({ length: g[0].length - 2 }, (_, x) =>
      kernel.reduce(
        (s, row, j) => s + row.reduce((t, k, i) => t + k * g[y + j][x + i], 0),
        0,
      ),
    ),
  );
}
function Grid({
  values,
  selected,
}: {
  values: number[][];
  selected?: { x: number; y: number };
}) {
  let max = Math.max(1, ...values.flat().map(Math.abs));
  return (
    <div
      className="vision-grid"
      style={{
        gridTemplateColumns: `repeat(${values[0].length}, minmax(0,1fr))`,
      }}
    >
      {values.map((row, y) =>
        row.map((n, x) => (
          <div
            key={`${x}-${y}`}
            className={
              selected &&
              Math.abs(x - selected.x) <= 1 &&
              Math.abs(y - selected.y) <= 1
                ? "vision-cell vision-selected"
                : "vision-cell"
            }
            style={{
              background: `rgba(49,93,74,${0.06 + (0.7 * Math.abs(n)) / max})`,
            }}
          >
            {Number(n.toFixed(2))}
          </div>
        )),
      )}
    </div>
  );
}
function Example({
  id,
  v,
  option,
}: {
  id: number;
  v: number[];
  option: string;
}) {
  const [a, b, c] = v;
  if (id === 0)
    return (
      <>
        <div
          className="vision-pixel"
          style={{ background: `rgb(${a},${b},${c})` }}
          aria-label={`Pixel red ${a}, green ${b}, blue ${c}`}
        />
        <p className="foundation-result">
          RGB = [{a}, {b}, {c}] · Normalized = [{fmt(a / 255)}, {fmt(b / 255)},{" "}
          {fmt(c / 255)}]
        </p>
      </>
    );
  if (id === 1) {
    const kernel =
        option === "Average"
          ? Array.from({ length: 3 }, () => Array(3).fill(1 / 9))
          : [
              [-1, 0, 1],
              [-1, 0, 1],
              [-1, 0, 1],
            ],
      output = convolve(base, kernel);
    return (
      <>
        <Grid values={base} selected={{ x: a, y: b }} />
        <p className="foundation-result">
          Selected 3×3 weighted sum: {fmt(output[b - 1][a - 1])}
        </p>
        <p className="foundation-note">
          The outlined cells are multiplied by the {option.toLowerCase()}{" "}
          kernel. This uses cross-correlation, the operation commonly called
          convolution in CNN libraries.
        </p>
        <Grid values={kernel} />
      </>
    );
  }
  if (id === 2) {
    let filtered = convolve(base, [
        [-a, 0, a],
        [-a, 0, a],
        [-a, 0, a],
      ]),
      relu = filtered.map((r) => r.map((x) => Math.max(0, x))),
      pool = [[Math.max(relu[0][0], relu[0][1], relu[1][0], relu[1][1])]],
      grid =
        option === "Input"
          ? base
          : option === "Filtered"
            ? filtered
            : option === "ReLU"
              ? relu
              : pool;
    return (
      <>
        <Grid values={grid} />
        <p className="foundation-result">
          {option}: {grid.length} × {grid[0].length}
        </p>
        <p className="foundation-note">
          A valid 3×3 edge filter, ReLU, and a single 2×2 max-pooling window
          with stride 2 are used.
        </p>
      </>
    );
  }
  if (id === 3) {
    const side = 2 * a + 1;
    return (
      <>
        <div
          className="vision-grid"
          style={{ gridTemplateColumns: `repeat(${side},1fr)` }}
        >
          {Array.from({ length: side * side }, (_, i) => (
            <div key={i} className="vision-field" />
          ))}
        </div>
        <p className="foundation-result">
          Receptive field: {side} × {side} input pixels
        </p>
        <p className="foundation-note">
          Assumes stride 1, dilation 1 and no pooling; boundary padding effects
          are ignored.
        </p>
      </>
    );
  }
  if (id === 4) {
    const transform =
      option === "Horizontal flip"
        ? "scaleX(-1)"
        : option === "Rotate"
          ? `rotate(${a}deg)`
          : "none";
    return (
      <>
        <div className="vision-augmentation">
          <div>F</div>
          <div style={{ transform }}>F</div>
        </div>
        <p className="foundation-result">
          Original and {option.toLowerCase()}
          {option === "Rotate" ? ` (${a}°)` : ""}
        </p>
        <p className="foundation-note">
          A transformation that changes the meaning of a letter may not preserve
          its label.
        </p>
      </>
    );
  }
  if (id === 5)
    return (
      <>
        <div className="vision-layers">
          {Array.from({ length: a }, (_, i) => (
            <div key={i}>
              Feature layer {i + 1}
              <strong>
                {option === "Frozen features" ? "Frozen" : "Trainable"}
              </strong>
            </div>
          ))}
          <div>
            Task head<strong>Trainable</strong>
          </div>
        </div>
        <p className="foundation-note">
          This is a conceptual diagram; no network is trained in this
          experiment.
        </p>
      </>
    );
  if (id === 6) {
    const boxes = [
      { x: 15, y: 23, w: 28, h: 42, score: 0.88, label: "Object A" },
      { x: 58, y: 37, w: 27, h: 35, score: 0.61, label: "Object B" },
      { x: 35, y: 11, w: 24, h: 30, score: 0.28, label: "Object C" },
    ];
    return (
      <>
        <div
          className="vision-scene"
          role="img"
          aria-label="Illustrative detection boxes"
        >
          {boxes
            .filter((q) => q.score >= a)
            .map((q) => (
              <div
                className="vision-box"
                key={q.label}
                style={{
                  left: `${q.x}%`,
                  top: `${q.y}%`,
                  width: `${q.w}%`,
                  height: `${q.h}%`,
                }}
              >
                <span>
                  {q.label}: {fmt(q.score)}
                </span>
              </div>
            ))}
        </div>
        <p className="foundation-result">
          {boxes.filter((q) => q.score >= a).length} of {boxes.length} boxes
          retained
        </p>
        <p className="foundation-note">
          The boxes and scores are illustrative; no detector or non-maximum
          suppression is run.
        </p>
      </>
    );
  }
  const scores = [
      [0.1, 0.2, 0.3, 0.2, 0.1],
      [0.2, 0.7, 0.8, 0.6, 0.2],
      [0.2, 0.8, 0.95, 0.75, 0.3],
      [0.1, 0.6, 0.8, 0.7, 0.2],
      [0.1, 0.2, 0.3, 0.2, 0.1],
    ],
    mask = scores.map((row) => row.map((n) => (n >= a ? 1 : 0))),
    count = mask.flat().reduce<number>((s, n) => s + n, 0);
  return (
    <>
      <Grid values={mask} />
      <p className="foundation-result">
        Foreground pixels {count} of 25 · Whole-image label:{" "}
        {count ? "foreground present" : "no foreground"}
      </p>
      <p className="foundation-note">
        The mask thresholds fixed illustrative pixel scores; the whole-image
        label is derived from the mask.
      </p>
    </>
  );
}
export default function VisionLab() {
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
      aria-labelledby="vision-heading"
    >
      <div className="section-label">CHAPTER 09 · 8 INTERACTIVE LESSONS</div>
      <h1 id="vision-heading">Computer vision</h1>
      <p className="lab-intro">
        Explore how images are represented and processed.
      </p>
      <div className="lab-layout">
        <nav className="lesson-nav" aria-label="Computer vision lessons">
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
              <Example id={selected} v={values} option={option} />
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
                    disabled={selected === 4 && option !== "Rotate"}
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
          <LessonDetails chapter="vision" index={selected} />
        </article>
      </div>
    </section>
  );
}
