"use client";

import {
  DataTable,
  ExperimentChapter,
  Graph,
  Readout,
  fmt,
  seeded,
  slider,
  span,
  type Experiment,
} from "./experiment-chapter";

const percent = (value: number) => fmt(100 * value) + "%";
const random = seeded(834);
const fairnessData = span(120).map((i) => {
  const group = Number(i >= 60);
  const label = Number(random() < (group ? 0.35 : 0.65));
  const score = 0.15 + 0.25 * label + 0.55 * random();
  return { group, label, score };
});
const exampleWeights = [1.2, 0.7, -0.8];
const contributions = (x: number[]) => x.map((v, i) => v * exampleWeights[i]);
const score = (x: number[]) =>
  contributions(x).reduce((sum, v) => sum + v, -0.25);

const lessons: Experiment[] = [
  {
    title: "Fairness metrics",
    question:
      "Can different fairness metrics disagree on the same predictions?",
    controls: [
      slider("Group A threshold", 0, 1, 0.5, 0.05),
      slider("Group B threshold", 0, 1, 0.5, 0.05),
    ],
    run: ([a, b]) => {
      const stats = [a, b].map((threshold, group) => {
        const cases = fairnessData.filter((d) => d.group === group);
        const positive = cases.filter((d) => d.label === 1);
        const negative = cases.filter((d) => d.label === 0);
        const rate = (items: typeof cases) =>
          items.filter((d) => d.score >= threshold).length / items.length;
        return [rate(cases), rate(positive), rate(negative)];
      });
      return (
        <DataTable
          headers={["Metric", "Group A", "Group B", "Absolute gap (pp)"]}
          rows={[
            "Selection rate",
            "True-positive rate",
            "False-positive rate",
          ].map((label, i) => [
            label,
            percent(stats[0][i]),
            percent(stats[1][i]),
            fmt(100 * Math.abs(stats[0][i] - stats[1][i])),
          ])}
        />
      );
    },
    challenge:
      "Adjust thresholds to reduce the selection-rate gap. Check what happens to the error-rate gaps.",
    explanation:
      "Demographic parity compares positive prediction rates. Equal opportunity compares true-positive rates, and equalized odds also compares false-positive rates. The two synthetic groups have different positive label frequencies, so a threshold change can affect these criteria differently.",
    faq: [
      "Which metric should an application choose?",
      "It depends on who is affected, the consequences of errors, and how valid the labels and group comparisons are.",
    ],
  },
  {
    title: "Feature attribution",
    question: "How did the input features contribute to a single prediction?",
    controls: [
      slider("Feature x₁", -2, 2, 1, 0.1),
      slider("Feature x₂", -2, 2, 0.5, 0.1),
      slider("Feature x₃", -2, 2, 0.5, 0.1),
    ],
    run: (x) => (
      <>
        <DataTable
          headers={["Feature", "Value", "Coefficient", "Contribution vs zero"]}
          rows={contributions(x).map((v, i) => [
            "x" + (i + 1),
            fmt(x[i]),
            fmt(exampleWeights[i]),
            fmt(v),
          ])}
        />
        <Readout>Baseline −0.25 plus contributions = {fmt(score(x))}</Readout>
      </>
    ),
    challenge:
      "Make x₃ positive and then negative. Notice when it pushes the score down or up.",
    explanation:
      "For this linear model, the contribution relative to an all-zero baseline is each coefficient multiplied by its feature value. Adding the baseline and these contributions reconstructs the score exactly. Attribution for nonlinear models can depend on the baseline and how interactions are shared.",
    faq: [
      "Does a large attribution prove causation?",
      "No. It describes the model calculation for this input and baseline.",
    ],
  },
  {
    title: "Counterfactual explanations",
    question:
      "How much would one feature need to change to cross the decision boundary?",
    controls: [
      slider("Feature x₁", -2, 2, -0.5, 0.1),
      slider("Feature x₂", -2, 2, 0.5, 0.1),
      slider("Editable feature (1 or 2)", 1, 2, 1),
    ],
    run: ([x, y, choice]) => {
      const features = [x, y, 0];
      const current = score(features);
      const index = choice - 1;
      const proposed = features[index] - current / exampleWeights[index];
      return (
        <>
          <Readout>
            Current score {fmt(current)} · Class {Number(current >= 0)}
          </Readout>
          <DataTable
            headers={["Feature", "Current", "Boundary value", "Change"]}
            rows={[
              [
                "x" + choice,
                fmt(features[index]),
                fmt(proposed),
                fmt(proposed - features[index]),
              ],
            ]}
          />
          <p className="foundation-note">
            {Math.abs(proposed) > 2
              ? "The boundary is outside the allowed input range for the selected feature."
              : "The boundary is inside the allowed range. Move past it in the indicated direction to strictly reverse the score’s sign."}
          </p>
        </>
      );
    },
    challenge:
      "Switch the editable feature and compare the size and feasibility of the suggested change.",
    explanation:
      "A counterfactual asks how the prediction changes under alternative inputs. Here one feature changes while the others stay fixed, and solving the linear score equation gives the exact boundary value. Real changes may be constrained or affect several features together.",
    faq: [
      "Is every model counterfactual actionable?",
      "No. A feature may be immutable, outside a feasible range, or linked to other features.",
    ],
  },
  {
    title: "Robustness and adversarial examples",
    question: "How stable is a fixed toy classifier near its boundary?",
    controls: [
      slider("Starting feature x₁", -0.5, 1, 0.4, 0.05),
      slider("Perturbation to x₂", -0.8, 0.8, 0.1, 0.05),
    ],
    run: ([x, delta]) => {
      const original = score([x, 0.25, 0]);
      const changed = score([x, 0.25 + delta, 0]);
      return (
        <>
          <Graph
            label="Perturbation to synthetic feature x₂ vs model score"
            traces={[
              {
                label: "Score",
                points: [
                  [-0.8, score([x, -0.55, 0])],
                  [0.8, score([x, 1.05, 0])],
                ],
              },
              {
                label: "Boundary",
                points: [
                  [-0.8, 0],
                  [0.8, 0],
                ],
              },
              {
                label: "Selected perturbation",
                points: [[delta, changed]],
                dots: true,
              },
            ]}
          />
          <Readout>
            Original class {Number(original >= 0)} · Perturbed class{" "}
            {Number(changed >= 0)} · Change magnitude {fmt(Math.abs(delta))}
          </Readout>
        </>
      );
    },
    challenge:
      "Compare decision changes near the boundary with changes from a starting point farther away.",
    explanation:
      "A classifier can change its decision when input moves across a boundary. This synthetic two-feature example measures sensitivity to a manually selected perturbation. A deliberately chosen perturbation intended to alter a prediction is called adversarial.",
    faq: [
      "Does this establish robustness to every kind of change?",
      "No. It only probes one input direction and the selected perturbation range.",
    ],
  },
  {
    title: "Privacy and memorization",
    question: "How can an exact lookup retain a rare training record?",
    controls: [
      slider("Copies of the rare synthetic record", 0, 5, 1),
      slider("Minimum count to report", 1, 6, 2),
    ],
    run: ([copies, threshold]) => {
      const counts = [12, 8, copies];
      return (
        <>
          <DataTable
            headers={["Synthetic record", "Visible count"]}
            rows={counts.map((count, i) => [
              ["Common A", "Common B", "Rare canary"][i],
              count >= threshold ? count : "Suppressed",
            ])}
          />
          <Readout>
            Rare record is {copies >= threshold ? "visible" : "suppressed"}{" "}
            under this rule.
          </Readout>
        </>
      );
    },
    challenge:
      "Add or remove one synthetic record at the reporting cutoff. Observe whether the release changes.",
    explanation:
      "A system that remembers exact records can reveal details from its training collection. This lookup demonstration uses invented records and illustrates how a release can depend on one contribution. A count threshold can hide some rare rows, but the release can still change at the threshold.",
    faq: [
      "Does count suppression provide differential privacy?",
      "No. Differential privacy requires a formal bound on how much the output distribution changes when a record changes.",
    ],
  },
  {
    title: "Monitoring in production",
    question: "What can you detect before outcome labels arrive?",
    controls: [
      slider("Input drift", 0, 1, 0.4, 0.05),
      slider("Label delay (batches)", 0, 10, 3),
      slider("Input alert threshold", 0.1, 1, 0.3, 0.05),
    ],
    run: ([drift, delay, threshold]) => {
      const shifts = span(21).map((i) => (drift * Math.max(0, i - 8)) / 12);
      const accuracies = shifts
        .slice(0, 21 - delay)
        .map(
          (shift, i) => [i + delay, 0.92 - 0.45 * shift] as [number, number],
        );
      const first = shifts.findIndex((shift) => shift >= threshold);
      return (
        <>
          <Graph
            label="Batch when measurements become available"
            traces={[
              {
                label: "Input shift",
                points: shifts.map((shift, i) => [i, shift]),
              },
              {
                label: "Input alert threshold",
                points: [
                  [0, threshold],
                  [20, threshold],
                ],
              },
              { label: "Simulated accuracy, delayed", points: accuracies },
            ]}
          />
          <Readout>
            {first < 0
              ? "No input alert"
              : "First input alert at batch " + first}{" "}
            · Latest accuracy refers to batch {20 - delay}
          </Readout>
        </>
      );
    },
    challenge:
      "Increase label delay. Which signal can you still observe immediately?",
    explanation:
      "Input statistics are available at serving time, while accuracy often needs labels that arrive later. This toy scenario specifies a shift and a related drop in accuracy, then delays when accuracy becomes observable. In practice their relationship must be measured.",
    faq: [
      "Does input drift always mean quality dropped?",
      "No. Monitor task outcomes when labels are available and investigate changes in the inputs.",
    ],
  },
  {
    title: "End-to-end ML workflow",
    question:
      "How do data, training, validation, testing, and monitoring fit together?",
    controls: [
      slider("Training examples", 10, 60, 35),
      slider("Decision threshold", 0, 1, 0.5, 0.05),
      slider("New input shift", 0, 2, 0.7, 0.1),
      slider("Stage (1–5)", 1, 5, 1),
    ],
    run: ([count, threshold, shift, stage]) => {
      const random = seeded(733);
      const sample = (size: number, offset = 0) =>
        span(size).map(() => {
          const label = Number(random() > 0.5);
          return { label, x: 2 * random() - 1 + 1.2 * label + offset };
        });
      const train = sample(60).slice(0, count);
      const validation = sample(30);
      const test = sample(50);
      const live = sample(50, shift);
      const mean = (label: number) => {
        const cases = train.filter((item) => item.label === label);
        return cases.length
          ? cases.reduce((sum, item) => sum + item.x, 0) / cases.length
          : label;
      };
      const midpoint = (mean(0) + mean(1)) / 2;
      const accuracy = (data: typeof train) =>
        data.filter(
          (item) =>
            Number(
              1 / (1 + Math.exp(-3 * (item.x - midpoint))) >= threshold,
            ) === item.label,
        ).length / data.length;
      const rows = [
        ["1 · Data collection", count + " training, 30 validation, 50 test"],
        ["2 · Training", "Fitted class midpoint " + fmt(midpoint)],
        [
          "3 · Validation",
          percent(accuracy(validation)) + " at threshold " + fmt(threshold),
        ],
        ["4 · Held-out test", percent(accuracy(test))],
        ["5 · Monitoring", percent(accuracy(live)) + " on shifted inputs"],
      ];
      return (
        <DataTable
          headers={["Workflow stage", "Result"]}
          rows={rows.slice(0, stage)}
        />
      );
    },
    challenge:
      "Adjust the threshold using stage 3. Freeze the choice for stage 4, then increase shift at stage 5.",
    explanation:
      "The classifier learns the midpoint of two class means from training examples. Validation supports threshold selection. Held-out testing estimates performance after choices are settled. A final synthetic batch shifts both class input distributions to demonstrate monitoring. All four samples are generated from separate draws.",
    faq: [
      "Why freeze the threshold before opening stage 4?",
      "Repeatedly adjusting settings using held-out results turns the test set into another validation set.",
    ],
  },
];

export default function ResponsibleLab() {
  return (
    <ExperimentChapter
      number={13}
      title="Responsible and practical ML"
      lessons={lessons}
    />
  );
}
