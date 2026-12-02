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

const cycle = (t: number) => Math.sin((t * Math.PI) / 4);
const random = seeded(1357);
const noise = span(48).map(() => 2 * random() - 1);
const observations = span(40).map(
  (i) => 8 + 0.22 * i + 2 * cycle(i) + noise[i],
);
const points = (values: number[], start = 0): [number, number][] =>
  values.map((y, i) => [start + i, y]);
const average = (values: number[]) =>
  values.reduce((a, b) => a + b, 0) / values.length;

const lessons: Experiment[] = [
  {
    title: "Time-series components",
    question: "What patterns contribute to the observed series?",
    controls: [
      slider("Trend per step", -0.3, 0.5, 0.2, 0.05),
      slider("Seasonal amplitude", 0, 5, 2, 0.1),
      slider("Noise amplitude", 0, 3, 1, 0.1),
    ],
    run: ([slope, season, variance]) => (
      <Graph
        label="Time vs observed value"
        traces={[
          {
            label: "Observations",
            points: points(
              noise.map(
                (n, i) => 10 + slope * i + season * cycle(i) + variance * n,
              ),
            ),
          },
          {
            label: "Trend",
            points: points(noise.map((_, i) => 10 + slope * i)),
          },
          {
            label: "Trend + season",
            points: points(
              noise.map((_, i) => 10 + slope * i + season * cycle(i)),
            ),
          },
        ]}
      />
    ),
    challenge:
      "Set noise to zero to see the repeating pattern, then set the seasonal amplitude to zero.",
    explanation:
      "This additive series combines a straight trend, a seasonal cycle that repeats every eight steps, and a fixed sequence of noise. The controls vary the contributions independently.",
    faq: [
      "Is seasonality always annual?",
      "No. Seasonality can repeat on any regular calendar or sampling cycle.",
    ],
  },
  {
    title: "Lagged features",
    question: "Which previous value makes a useful prediction?",
    controls: [slider("Lag", 1, 12, 1), slider("Selected time", 12, 39, 20)],
    run: ([lag, t]) => {
      const predictions = observations.slice(0, observations.length - lag);
      const mae = average(
        predictions.map((v, i) => Math.abs(v - observations[i + lag])),
      );
      return (
        <>
          <Graph
            label="Time vs value"
            traces={[
              { label: "Observed", points: points(observations) },
              { label: "Lagged prediction", points: points(predictions, lag) },
              {
                label: "Selected actual and prediction",
                points: [
                  [t, observations[t]],
                  [t, predictions[t - lag]],
                ],
                dots: true,
              },
            ]}
          />
          <Readout>
            At t={t}, use t={t - lag}. Mean absolute error {fmt(mae)} over
            available predictions.
          </Readout>
        </>
      );
    },
    challenge:
      "Compare lag 1 and lag 8, the period of this series. Which one predicts better?",
    explanation:
      "A lag takes an earlier observation as a feature. This predictor simply copies the lagged value. Larger lags lose more initial training rows because early timestamps have no history at that offset.",
    faq: [
      "Can a lag use a future value?",
      "A forecasting feature has to be available at the prediction time. A future value would leak information.",
    ],
  },
  {
    title: "Time-series validation",
    question: "Can a split accidentally train on the future?",
    controls: [
      slider("Training observations", 12, 32, 26),
      slider("Split (0: chronological, 1: shuffled)", 0, 1, 0),
    ],
    run: ([count, shuffle]) => {
      const order = span(observations.length);
      const random = seeded(177);
      if (shuffle)
        for (let i = order.length - 1; i > 0; i--) {
          const j = Math.floor(random() * (i + 1));
          [order[i], order[j]] = [order[j], order[i]];
        }
      const train = order.slice(0, count);
      const test = order.slice(count);
      const mean = average(train.map((i) => observations[i]));
      return (
        <>
          <Graph
            label="Time vs value by split"
            traces={[
              {
                label: "Training",
                dots: true,
                points: train.map((i) => [i, observations[i]]),
              },
              {
                label: "Test",
                dots: true,
                points: test.map((i) => [i, observations[i]]),
              },
              {
                label: "Training mean",
                points: [
                  [0, mean],
                  [39, mean],
                ],
              },
            ]}
          />
          <Readout>
            Test MAE{" "}
            {fmt(average(test.map((i) => Math.abs(observations[i] - mean))))} ·
            Test timestamps before the last training time:{" "}
            {test.filter((i) => i < Math.max(...train)).length}
          </Readout>
        </>
      );
    },
    challenge:
      "Compare the two splits. Would the shuffled score be valid for forecasting a future period?",
    explanation:
      "This baseline predicts the average of the training observations. A chronological split measures error on later observations. Shuffling lets the training average use timestamps later than some test points and also changes which observations are evaluated.",
    faq: [
      "How can we evaluate several future periods?",
      "Use rolling or expanding training windows and evaluate each forecast on the subsequent period.",
    ],
  },
  {
    title: "Forecasting and uncertainty",
    question: "Why does uncertainty grow with forecast horizon?",
    controls: [
      slider("Forecast steps", 1, 16, 8),
      slider("Known innovation standard deviation", 0.1, 3, 0.8, 0.1),
    ],
    run: ([horizon, sigma]) => {
      const history = observations.slice(0, 24);
      const last = history[history.length - 1];
      const intervals = span(horizon + 1).map(
        (h) => 1.96 * sigma * Math.sqrt(h),
      );
      return (
        <>
          <Graph
            label="Time vs random-walk forecast"
            traces={[
              { label: "Observed history", points: points(history) },
              {
                label: "Forecast",
                points: points(
                  intervals.map(() => last),
                  23,
                ),
              },
              {
                label: "Upper 95% bound",
                points: points(
                  intervals.map((d) => last + d),
                  23,
                ),
              },
              {
                label: "Lower 95% bound",
                points: points(
                  intervals.map((d) => last - d),
                  23,
                ),
              },
            ]}
          />
          <Readout>
            At horizon {horizon}, interval width {fmt(2 * intervals[horizon])}
          </Readout>
        </>
      );
    },
    challenge:
      "Double the horizon, then double the innovation scale. Which change doubles the interval width?",
    explanation:
      "Under a random walk with independent Gaussian increments, future increments have mean zero and their variances add. The forecast is the last value, and the pointwise interval extends 1.96 × σ√h on each side. This forecast model is assumed for illustration.",
    faq: [
      "Does 95% apply to the entire path at once?",
      "No. Each interval is for one horizon. Simultaneous coverage of every future time is a different quantity.",
    ],
  },
  {
    title: "Change-point detection",
    question: "When does a change in the mean become detectable?",
    controls: [
      slider("Mean jump", 0, 5, 2, 0.1),
      slider("Alarm threshold", 0.1, 4, 1, 0.1),
      slider("Window size", 2, 10, 5),
    ],
    run: ([jump, threshold, window]) => {
      const series = noise.map((n, i) => n + (i >= 24 ? jump : 0));
      const scores = span(series.length - 2 * window + 1).map((i) => {
        const recent = average(series.slice(i + window, i + 2 * window));
        const prior = average(series.slice(i, i + window));
        return Math.abs(recent - prior);
      });
      const flags = scores.flatMap((score, i) =>
        score >= threshold
          ? [[i + 2 * window - 1, score] as [number, number]]
          : [],
      );
      return (
        <>
          <Graph
            label="Time vs value and change score"
            traces={[
              { label: "Signal", points: points(series) },
              { label: "Window score", points: points(scores, 2 * window - 1) },
              { label: "Alarm", points: flags, dots: true },
            ]}
          />
          <DataTable
            headers={["Measure", "Value"]}
            rows={[
              ["True change", 24],
              ["First alarm", flags[0]?.[0] ?? "None"],
              ["Alarms before change", flags.filter(([i]) => i < 24).length],
            ]}
          />
        </>
      );
    },
    challenge:
      "Lower the threshold until false alarms appear. Try a longer window and compare the first alarm.",
    explanation:
      "This online rule compares means from two adjacent past windows and raises an alarm when their absolute difference exceeds a cutoff. Longer windows can reduce noise and also delay detection of a new regime.",
    faq: [
      "Does the alarm time identify the change exactly?",
      "The alarm records when enough evidence reaches the threshold. The underlying change can occur earlier.",
    ],
  },
];

export default function TimeSeriesLab() {
  return (
    <ExperimentChapter
      number={11}
      title="Time series and sequential decisions"
      lessons={lessons}
    />
  );
}
