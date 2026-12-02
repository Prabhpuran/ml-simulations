"use client";
import { useState } from "react";
import LessonDetails from "./lesson-details";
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
    title: "A single neuron",
    question: "How does one neuron turn inputs into an output?",
    idea: "A neuron combines inputs using weights and a bias, then applies an activation function.",
    challenge:
      "Change the weight, bias and input. Watch the output move along the sigmoid curve.",
    controls: [
      { label: "Input x", min: -3, max: 3, step: 0.1, initial: 1 },
      { label: "Weight", min: -3, max: 3, step: 0.1, initial: 1 },
      { label: "Bias", min: -3, max: 3, step: 0.1, initial: 0 },
    ],
  },
  {
    title: "Activation functions",
    question: "Why do neural networks need nonlinearities?",
    idea: "Activation functions transform a neuron's input. Nonlinear activations let stacked layers express nonlinear functions.",
    challenge: "Compare sigmoid, tanh and ReLU as the input changes.",
    options: ["Sigmoid", "Tanh", "ReLU"],
    optionLabel: "Activation",
    controls: [{ label: "Input", min: -4, max: 4, step: 0.1, initial: 1 }],
  },
  {
    title: "Build a neural network",
    question: "How can several neurons create a nonlinear function?",
    idea: "This fixed one-hidden-layer network adds together ReLU neurons. Increasing the number of neurons adds more bends.",
    challenge:
      "Increase the hidden-neuron count and change their shared scale. Observe the resulting function.",
    controls: [
      { label: "Hidden neurons", min: 1, max: 6, step: 1, initial: 2 },
      { label: "Weight scale", min: 0.2, max: 2, step: 0.1, initial: 1 },
    ],
  },
  {
    title: "Forward pass",
    question: "How does an input move through a network?",
    idea: "The forward pass calculates each layer's output from the previous layer. This example has one ReLU hidden neuron and a sigmoid output.",
    challenge:
      "Change the input and hidden weight. Follow the values from input to prediction.",
    controls: [
      { label: "Input", min: -3, max: 3, step: 0.1, initial: 1 },
      { label: "Hidden weight", min: -3, max: 3, step: 0.1, initial: 1 },
    ],
  },
  {
    title: "Backpropagation",
    question: "How does an error tell a weight which way to move?",
    idea: "Backpropagation uses the chain rule to compute how the loss changes with each parameter. This example uses a sigmoid neuron and squared error.",
    challenge:
      "Change the weight and target. Compare the prediction, loss and gradient.",
    controls: [
      { label: "Weight", min: -4, max: 4, step: 0.1, initial: 1 },
      { label: "Target", min: 0, max: 1, step: 0.1, initial: 1 },
    ],
  },
  {
    title: "Initialization",
    question: "Why do initial weights matter?",
    idea: "Weights set a network's starting predictions and influence how gradients flow. This illustration compares several starting weight scales.",
    challenge:
      "Change the initial scale and input. Notice how a large scale can push sigmoid output toward saturation.",
    controls: [
      { label: "Weight scale", min: 0, max: 6, step: 0.1, initial: 1 },
      { label: "Input", min: -3, max: 3, step: 0.1, initial: 1 },
    ],
  },
  {
    title: "Vanishing and exploding gradients",
    question: "What happens when gradients pass through many layers?",
    idea: "In this simplified chain, backpropagation repeatedly multiplies by the same local derivative. Products below one shrink; products above one grow.",
    challenge:
      "Move the local derivative above and below one, then increase depth.",
    controls: [
      { label: "Local derivative", min: 0, max: 2, step: 0.05, initial: 0.8 },
      { label: "Layers", min: 1, max: 20, step: 1, initial: 8 },
    ],
  },
  {
    title: "Optimizers",
    question: "How does momentum change gradient descent?",
    idea: "Gradient descent follows the negative gradient. Momentum accumulates a moving velocity, which can accelerate motion and cause overshoot.",
    challenge:
      "Compare gradient descent, momentum, RMSProp and Adam on a quadratic loss.",
    options: ["Gradient descent", "Momentum", "RMSProp", "Adam"],
    optionLabel: "Optimizer",
    controls: [
      {
        label: "Learning rate",
        min: 0.01,
        max: 0.9,
        step: 0.01,
        initial: 0.15,
      },
      { label: "Steps", min: 0, max: 20, step: 1, initial: 8 },
    ],
  },
  {
    title: "Dropout",
    question: "What does randomly dropping neurons do?",
    idea: "Dropout temporarily removes selected activations during training. Inverted dropout rescales retained activations so their expected value is unchanged.",
    challenge:
      "Change the dropout rate and mask. Compare the original and dropped outputs.",
    controls: [
      { label: "Dropout rate", min: 0, max: 0.8, step: 0.1, initial: 0.3 },
      { label: "Mask sequence", min: 1, max: 12, step: 1, initial: 1 },
    ],
  },
  {
    title: "Batch normalization",
    question: "How are activations normalized within a batch?",
    idea: "Batch normalization subtracts the batch mean and divides by the batch standard deviation, then applies a learnable scale and shift.",
    challenge:
      "Change the scale and shift. Compare normalized values with their transformed values.",
    controls: [
      { label: "Scale γ", min: -2, max: 2, step: 0.1, initial: 1 },
      { label: "Shift β", min: -3, max: 3, step: 0.1, initial: 0 },
    ],
  },
  {
    title: "Neural-network regularization",
    question: "How does weight decay change an update?",
    idea: "L2 regularization adds a penalty for large weights. In this simple quadratic example it adds a term proportional to the weight to the gradient.",
    challenge:
      "Increase the penalty and compare the learned weight and prediction error.",
    controls: [
      { label: "L2 penalty", min: 0, max: 3, step: 0.1, initial: 0 },
      { label: "Training steps", min: 0, max: 40, step: 1, initial: 20 },
    ],
  },
  {
    title: "Embeddings",
    question: "How can objects be represented as vectors?",
    idea: "An embedding maps an item to a vector. Similarity can be measured using distance or cosine similarity, depending on the task.",
    challenge:
      "Move the query vector and compare its similarities to the two fixed vectors.",
    controls: [
      { label: "Query x", min: -2, max: 2, step: 0.1, initial: 1 },
      { label: "Query y", min: -2, max: 2, step: 0.1, initial: 0.5 },
    ],
  },
  {
    title: "Autoencoders",
    question: "What is lost when an input is compressed?",
    idea: "An autoencoder encodes an input into a smaller representation and reconstructs it. This toy linear encoder projects a 2D point onto one direction.",
    challenge:
      "Rotate the bottleneck direction and compare the reconstruction error.",
    controls: [
      {
        label: "Bottleneck angle (degrees)",
        min: -90,
        max: 90,
        step: 1,
        initial: 0,
      },
      { label: "Input x", min: -2, max: 2, step: 0.1, initial: 1 },
      { label: "Input y", min: -2, max: 2, step: 0.1, initial: 1 },
    ],
  },
];
const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));
const f = (x: number) => (Number.isFinite(x) ? x.toFixed(3) : "undefined");
type P = { x: number; y: number };
type Series = { name: string; color: string; points: P[]; dots?: boolean };
const G = "#315d4a",
  O = "#d77645",
  B = "#486bb3";
function Plot({
  series,
  range = [-4, 4, -2, 2],
  axis,
}: {
  series: Series[];
  range?: [number, number, number, number];
  axis: string;
}) {
  const [xmin, xmax, ymin, ymax] = range,
    sx = (x: number) => 45 + ((x - xmin) / (xmax - xmin)) * 480,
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
          <clipPath id="neural-clip">
            <rect x="45" y="40" width="480" height="220" />
          </clipPath>
        </defs>
        {Array.from({ length: 5 }, (_, i) => {
          let y = ymin + ((ymax - ymin) * i) / 4;
          return (
            <g key={i}>
              <line
                className="grid-line"
                x1="45"
                x2="525"
                y1={sy(y)}
                y2={sy(y)}
              />
              <text className="tick" x="39" y={sy(y) + 4} textAnchor="end">
                {Number(y.toFixed(1))}
              </text>
            </g>
          );
        })}
        <g clipPath="url(#neural-clip)">
          {series.map((s, i) =>
            s.dots ? (
              s.points.map((p, j) => (
                <circle
                  key={`${i}-${j}`}
                  cx={sx(p.x)}
                  cy={sy(p.y)}
                  r="5"
                  fill={s.color}
                />
              ))
            ) : (
              <polyline
                key={i}
                fill="none"
                stroke={s.color}
                strokeWidth="2.5"
                points={s.points.map((p) => `${sx(p.x)},${sy(p.y)}`).join(" ")}
              />
            ),
          )}
        </g>
        <text className="tick" x="45" y="282">
          {xmin}
        </text>
        <text className="tick" x="525" y="282" textAnchor="end">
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
function line(fn: (x: number) => number, min = -4, max = 4) {
  return Array.from({ length: 101 }, (_, i) => {
    let x = min + ((max - min) * i) / 100;
    return { x, y: fn(x) };
  });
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
  let [a, b, c] = v;
  let series: Series[] = [],
    range: [number, number, number, number] = [-4, 4, -2, 2],
    axis = "Input vs output",
    result = "",
    note = "";
  if (id === 0) {
    let z = a * b + c,
      y = sigmoid(z);
    series = [
      { name: "Sigmoid", color: G, points: line(sigmoid) },
      {
        name: "Selected weighted input",
        color: O,
        dots: true,
        points: [{ x: z, y }],
      },
    ];
    result = `Weighted input ${f(z)} · Output ${f(y)}`;
  }
  if (id === 1) {
    let fn =
      option === "Tanh"
        ? Math.tanh
        : option === "ReLU"
          ? (x: number) => Math.max(0, x)
          : sigmoid;
    series = [
      { name: option, color: G, points: line(fn) },
      { name: "Selected", color: O, dots: true, points: [{ x: a, y: fn(a) }] },
    ];
    range = [-4, 4, -1.5, 4];
    result = `${option}(${f(a)}) = ${f(fn(a))}`;
  }
  if (id === 2) {
    let fn = (x: number) =>
      Array.from(
        { length: a },
        (_, i) =>
          Math.max(0, b * x - (-1.5 + i * 0.6)) * (i % 2 ? -0.35 : 0.35),
      ).reduce((s, x) => s + x, 0);
    series = [{ name: "Network output", color: G, points: line(fn) }];
    range = [-4, 4, -8, 8];
    result = `${a} hidden ReLU neurons · Output at x = 1: ${f(fn(1))}`;
    note =
      "Weights and biases are fixed for illustration; the network is not trained.";
  }
  if (id === 3) {
    let z = a * b + 0.2,
      h = Math.max(0, z),
      y = sigmoid(1.2 * h - 0.3);
    series = [
      {
        name: "Activation by stage",
        color: G,
        dots: true,
        points: [
          { x: 0, y: a },
          { x: 1, y: z },
          { x: 2, y: h },
          { x: 3, y: y },
        ],
      },
    ];
    range = [0, 3, -10, 10];
    axis = "Stage: input 0, hidden input 1, ReLU 2, prediction 3";
    result = `Input ${f(a)} → hidden input ${f(z)} → ReLU ${f(h)} → prediction ${f(y)}`;
  }
  if (id === 4) {
    let y = sigmoid(a),
      loss = (y - b) ** 2,
      grad = 2 * (y - b) * y * (1 - y);
    series = [
      { name: "Loss", color: G, points: line((x) => (sigmoid(x) - b) ** 2) },
      {
        name: "Current weight",
        color: O,
        dots: true,
        points: [{ x: a, y: loss }],
      },
    ];
    range = [-4, 4, 0, 1];
    axis = "Weight vs squared loss";
    result = `Prediction ${f(y)} · Loss ${f(loss)} · dLoss/dWeight ${f(grad)}`;
    note =
      "The input is fixed at 1; the gradient is computed using the chain rule.";
  }
  if (id === 5) {
    let y = sigmoid(a * b);
    series = [
      { name: "Sigmoid", color: G, points: line(sigmoid) },
      {
        name: "Selected activation",
        color: O,
        dots: true,
        points: [{ x: a * b, y }],
      },
    ];
    range = [-4, 4, 0, 1];
    result = `Weighted input ${f(a * b)} · Sigmoid output ${f(y)} · Local derivative ${f(y * (1 - y))}`;
    note =
      "The plot clips weighted inputs outside −4 to 4; the values above remain exact.";
  }
  if (id === 6) {
    let p = Array.from({ length: b + 1 }, (_, i) => ({ x: i, y: a ** i })),
      max = Math.max(1, ...p.map((q) => q.y));
    series = [{ name: "Gradient magnitude", color: G, points: p }];
    range = [0, 20, 0, max * 1.1];
    axis = "Layers traversed vs gradient magnitude";
    result = `After ${b} layers: ${f(a ** b)}`;
    note = "This is a scalar illustration; real layers have varying Jacobians.";
  }
  if (id === 7) {
    let x = -3,
      vel = 0,
      second = 0,
      p = [{ x: 0, y: x }];
    for (let i = 1; i <= b; i++) {
      const grad = 2 * (x - 1);
      let update = grad;
      if (option === "Momentum") {
        vel = 0.8 * vel + grad;
        update = vel;
      } else if (option === "RMSProp") {
        second = 0.9 * second + 0.1 * grad * grad;
        update = grad / (Math.sqrt(second) + 1e-8);
      } else if (option === "Adam") {
        vel = 0.9 * vel + 0.1 * grad;
        second = 0.999 * second + 0.001 * grad * grad;
        const correctedMean = vel / (1 - 0.9 ** i),
          correctedSecond = second / (1 - 0.999 ** i);
        update = correctedMean / (Math.sqrt(correctedSecond) + 1e-8);
      }
      x -= a * update;
      p.push({ x: i, y: x });
    }
    series = [
      { name: "Parameter", color: G, points: p },
      {
        name: "Minimum",
        color: B,
        points: [
          { x: 0, y: 1 },
          { x: 20, y: 1 },
        ],
      },
    ];
    let bound = Math.max(5, ...p.map((q) => Math.abs(q.y))) * 1.1;
    range = [0, 20, -bound, bound];
    axis = "Step vs parameter";
    result = `${option} · Parameter ${f(x)} · Loss ${f((x - 1) ** 2)}`;
    note =
      "Fixed learning rate. Momentum: 0.8; RMSProp: decay 0.9; Adam: β₁ = 0.9, β₂ = 0.999 with bias correction. Adaptive methods use ε = 10⁻⁸.";
  }
  if (id === 8) {
    let vals = [0.4, 0.7, 1.1, 0.8, 1.4, 1.2],
      mask = vals.map((_, i) => {
        let q = Math.sin((i + 1) * 83 + b * 37) * 43758.5453;
        return q - Math.floor(q) >= a;
      }),
      out = vals.map((x, i) => (mask[i] ? x / (1 - a) : 0));
    series = [
      {
        name: "Original",
        color: G,
        dots: true,
        points: vals.map((y, i) => ({ x: i + 1, y })),
      },
      {
        name: "After dropout",
        color: O,
        dots: true,
        points: out.map((y, i) => ({ x: i + 1, y })),
      },
    ];
    range = [0, 7, 0, 8];
    axis = "Neuron vs activation";
    result = `Retained ${mask.filter(Boolean).length} of 6 · Original sum ${f(vals.reduce((s, x) => s + x, 0))} · Dropped sum ${f(out.reduce((s, x) => s + x, 0))}`;
    note =
      "The mask is deterministic for the chosen sequence. Individual sums need not be equal.";
  }
  if (id === 9) {
    let vals = [1, 2, 3, 5, 7],
      mean = vals.reduce((s, x) => s + x, 0) / vals.length,
      variance = vals.reduce((s, x) => s + (x - mean) ** 2, 0) / vals.length,
      norm = vals.map((x) => (x - mean) / Math.sqrt(variance + 1e-5)),
      trans = norm.map((x) => a * x + b);
    series = [
      {
        name: "Normalized",
        color: G,
        dots: true,
        points: norm.map((y, i) => ({ x: i + 1, y })),
      },
      {
        name: "Scaled and shifted",
        color: O,
        dots: true,
        points: trans.map((y, i) => ({ x: i + 1, y })),
      },
    ];
    range = [0, 6, -7, 7];
    axis = "Example vs activation";
    result = `Batch mean ${f(mean)} · Batch variance ${f(variance)} · γ ${f(a)} · β ${f(b)}`;
  }
  if (id === 10) {
    let w = 0,
      p = [{ x: 0, y: w }];
    for (let i = 1; i <= b; i++) {
      w -= 0.1 * (2 * (w - 2) + 2 * a * w);
      p.push({ x: i, y: w });
    }
    series = [{ name: "Weight", color: G, points: p }];
    range = [0, 40, 0, 2.5];
    axis = "Training step vs weight";
    result = `Weight ${f(w)} · Unpenalized squared error ${f((w - 2) ** 2)} · Penalty ${f(a * w * w)}`;
    note = "This example minimizes (w − 2)² + λw² with learning rate 0.1.";
  }
  if (id === 11) {
    let mag = Math.hypot(a, b),
      cos1 = mag ? a / mag : NaN,
      cos2 = mag ? b / mag : NaN;
    series = [
      { name: "Item A (1, 0)", color: G, dots: true, points: [{ x: 1, y: 0 }] },
      { name: "Item B (0, 1)", color: O, dots: true, points: [{ x: 0, y: 1 }] },
      { name: "Query", color: B, dots: true, points: [{ x: a, y: b }] },
    ];
    range = [-2, 2, -2, 2];
    axis = "Embedding dimension 1 vs dimension 2";
    result = `Cosine to A ${f(cos1)} · Cosine to B ${f(cos2)}`;
    note = mag
      ? "These are illustrative vectors, not learned embeddings."
      : "Cosine similarity is undefined for a zero vector.";
  }
  if (id === 12) {
    let angle = (a * Math.PI) / 180,
      ux = Math.cos(angle),
      uy = Math.sin(angle),
      z = b * ux + c * uy,
      rx = z * ux,
      ry = z * uy;
    series = [
      {
        name: "Bottleneck direction",
        color: G,
        points: [
          { x: -2 * ux, y: -2 * uy },
          { x: 2 * ux, y: 2 * uy },
        ],
      },
      { name: "Input", color: O, dots: true, points: [{ x: b, y: c }] },
      {
        name: "Reconstruction",
        color: B,
        dots: true,
        points: [{ x: rx, y: ry }],
      },
    ];
    range = [-2, 2, -2, 2];
    axis = "Input dimension 1 vs dimension 2";
    result = `Latent value ${f(z)} · Reconstruction (${f(rx)}, ${f(ry)}) · Squared error ${f((b - rx) ** 2 + (c - ry) ** 2)}`;
    note =
      "The encoder and decoder are fixed linear projections; no training is performed.";
  }
  return (
    <>
      <Plot series={series} range={range} axis={axis} />
      <p className="foundation-result" aria-live="polite">
        {result}
      </p>
      {note && <p className="foundation-note">{note}</p>}
    </>
  );
}
export default function NeuralLab() {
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
      aria-labelledby="neural-heading"
    >
      <div className="section-label">CHAPTER 08 · 13 INTERACTIVE LESSONS</div>
      <h1 id="neural-heading">Neural-network foundations</h1>
      <p className="lab-intro">
        Explore the operations and learning dynamics behind neural networks.
      </p>
      <div className="lab-layout">
        <nav className="lesson-nav" aria-label="Neural network lessons">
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
          <LessonDetails chapter="neural" index={selected} />
        </article>
      </div>
    </section>
  );
}
