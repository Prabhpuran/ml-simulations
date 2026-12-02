"use client";

import { useState } from "react";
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

const GOAL = 5;
const actions = [-1, 1];
const move = (state: number, action: number) =>
  Math.max(0, Math.min(GOAL, state + action));

function Track({ state }: { state: number }) {
  return (
    <div
      className="vision-grid"
      style={{ gridTemplateColumns: "repeat(6,minmax(0,1fr))" }}
    >
      {span(6).map((i) => (
        <div
          className={"vision-cell" + (i === state ? " vision-selected" : "")}
          key={i}
          style={{ background: i === GOAL ? "#bed7bb" : "#edf3eb" }}
        >
          {i === state ? "Agent" : i === GOAL ? "Goal" : i}
        </div>
      ))}
    </div>
  );
}

function Environment({ stepCost }: { stepCost: number }) {
  const [state, setState] = useState({ position: 0, total: 0, steps: 0 });
  function take(action: number) {
    setState((current) => {
      if (current.position === GOAL) return current;
      const position = move(current.position, action);
      return {
        position,
        total: current.total + (position === GOAL ? 1 : stepCost),
        steps: current.steps + 1,
      };
    });
  }
  return (
    <>
      <Track state={state.position} />
      <Readout>
        State {state.position} · Steps {state.steps} · Total reward{" "}
        {fmt(state.total)}
      </Readout>
      <div className="lab-legend">
        <button
          className="lab-reset"
          type="button"
          onClick={() => take(-1)}
          disabled={state.position === GOAL}
        >
          Move left
        </button>
        <button
          className="lab-reset"
          type="button"
          onClick={() => take(1)}
          disabled={state.position === GOAL}
        >
          Move right
        </button>
        <button
          className="lab-reset"
          type="button"
          onClick={() => setState({ position: 0, total: 0, steps: 0 })}
        >
          Restart episode
        </button>
      </div>
    </>
  );
}

function bandit(
  probabilities: number[],
  epsilon: number,
  rounds: number,
  seed: number,
  optimistic: number,
) {
  const random = seeded(seed);
  const counts = probabilities.map(() => 0);
  const estimates = probabilities.map(() => optimistic);
  let total = 0;
  const history: [number, number][] = [[0, 0]];
  for (let i = 0; i < rounds; i++) {
    const choice =
      random() < epsilon
        ? Math.floor(random() * counts.length)
        : estimates.indexOf(Math.max(...estimates));
    const reward = Number(random() < probabilities[choice]);
    counts[choice]++;
    estimates[choice] += (reward - estimates[choice]) / counts[choice];
    total += reward;
    history.push([i + 1, total]);
  }
  return { counts, estimates, total, history };
}

function trainQ(episodes: number, epsilon: number) {
  const random = seeded(193);
  const q = span(6).map(() => [0, 0]);
  let successes = 0;
  for (let episode = 0; episode < episodes; episode++) {
    let state = 0;
    for (let step = 0; step < 30 && state !== GOAL; step++) {
      const choice =
        random() < epsilon
          ? Math.floor(random() * 2)
          : Number(q[state][1] > q[state][0]);
      const next = move(state, actions[choice]);
      const reward = next === GOAL ? 1 : -0.05;
      const target = reward + 0.9 * Math.max(...q[next]);
      q[state][choice] += 0.3 * (target - q[state][choice]);
      state = next;
    }
    successes += Number(state === GOAL);
  }
  return { q, successes };
}

const lessons: Experiment[] = [
  {
    title: "Agent and environment",
    question: "What happens after the agent takes an action?",
    controls: [],
    run: () => <Environment stepCost={-0.05} />,
    challenge:
      "Reach the goal, then restart and take a detour. Compare total rewards.",
    explanation:
      "The track position is the state. An action moves left or right and produces a new state and reward. The goal gives +1 and ends the episode. Every other move costs 0.05, including moves against the left boundary.",
    faq: [
      "Is the reward the same as the state?",
      "The reward evaluates a transition. The state describes the situation the agent observes.",
    ],
  },
  {
    title: "Exploration versus exploitation",
    question: "How costly is it to commit to the first good option?",
    controls: [
      slider("Exploration ε", 0, 1, 0.2, 0.05),
      slider("Rounds", 10, 250, 100, 10),
      slider("Random sequence", 1, 20, 1),
    ],
    run: ([epsilon, rounds, seed]) => {
      const proposed = bandit([0.3, 0.7], epsilon, rounds, seed * 939, 0);
      const greedy = bandit([0.3, 0.7], 0, rounds, seed * 939, 0);
      return (
        <>
          <Graph
            label="Round vs cumulative reward"
            traces={[
              { label: "Selected exploration", points: proposed.history },
              { label: "Greedy reference", points: greedy.history },
            ]}
          />
          <Readout>
            Better arm chosen {proposed.counts[1]} of {rounds} rounds
          </Readout>
        </>
      );
    },
    challenge:
      "Set ε to zero, then try 0.2. Repeat with several random sequences.",
    explanation:
      "An ε-greedy policy samples a random action with probability ε and otherwise chooses its current best estimate. Both agents start with zero estimates and break ties toward the weaker first arm. Exploration can discover a better option and also spend rounds on weaker options.",
    faq: [
      "Does more exploration always help?",
      "No. At ε=1 the agent keeps choosing randomly even after it has learned which arm is better.",
    ],
  },
  {
    title: "Multi-armed bandits",
    question: "How do estimates change as an agent samples several arms?",
    controls: [
      slider("Rounds", 1, 300, 80),
      slider("Exploration ε", 0, 1, 0.2, 0.05),
      slider("Arm C win probability", 0, 1, 0.75, 0.05),
    ],
    run: ([rounds, epsilon, c]) => {
      const probabilities = [0.3, 0.55, c];
      const { counts, estimates, total } = bandit(
        probabilities,
        epsilon,
        rounds,
        411,
        1,
      );
      return (
        <>
          <DataTable
            headers={["Arm", "True mean", "Pulls", "Estimated mean"]}
            rows={probabilities.map((p, i) => [
              ["A", "B", "C"][i],
              fmt(p),
              counts[i],
              counts[i] ? fmt(estimates[i]) : "Untried",
            ])}
          />
          <Readout>
            Total reward {total} from {rounds} pulls
          </Readout>
        </>
      );
    },
    challenge:
      "Change arm C from the strongest to the weakest and watch how the pull counts shift.",
    explanation:
      "A bandit arm pays one or zero here. The agent updates each sampled arm with its empirical mean and starts untried arms at an optimistic value of one. This simulation uses a fixed random stream to make changes reproducible.",
    faq: [
      "What separates a bandit from a general RL task?",
      "A standard bandit has no state transitions whose consequences affect later rewards.",
    ],
  },
  {
    title: "Value functions",
    question: "How much future reward is available from each starting state?",
    controls: [
      slider("Discount γ", 0, 1, 0.8, 0.05),
      slider("Chance of moving right", 0.1, 1, 0.8, 0.05),
    ],
    run: ([gamma, p]) => {
      let values = span(6).map(() => 0);
      for (let iteration = 0; iteration < 400; iteration++) {
        values = values.map((_, s) => {
          if (s === GOAL) return 0;
          const reward = (next: number) =>
            next === GOAL ? 1 : -0.05 + gamma * values[next];
          return p * reward(move(s, 1)) + (1 - p) * reward(move(s, -1));
        });
      }
      return (
        <Graph
          label="Track state vs estimated discounted return"
          traces={[
            { label: "Policy value", points: values.map((v, i) => [i, v]) },
          ]}
        />
      );
    },
    challenge:
      "Lower the chance of moving right. Does every state still have positive value?",
    explanation:
      "A state value is the expected discounted sum of future rewards under a policy. This simulation runs 400 Bellman updates for a fixed policy that moves right with the selected probability. The result is an approximation that can converge slowly near γ=1.",
    faq: [
      "Why is terminal value zero?",
      "The goal reward is paid on arrival. The episode has no future rewards after that transition.",
    ],
  },
  {
    title: "Q-learning",
    question: "How do sampled transitions update action values?",
    controls: [
      slider("Training episodes", 0, 160, 40),
      slider("Exploration ε", 0, 1, 0.25, 0.05),
    ],
    run: ([episodes, epsilon]) => {
      const { q, successes } = trainQ(episodes, epsilon);
      return (
        <>
          <DataTable
            headers={["State", "Q(left)", "Q(right)", "Greedy move"]}
            rows={q
              .slice(0, GOAL)
              .map(([left, right], s) => [
                s,
                fmt(left),
                fmt(right),
                right > left ? "Right" : "Left",
              ])}
          />
          <Readout>
            Goals reached during training {successes} of {episodes}
          </Readout>
        </>
      );
    },
    challenge:
      "Increase episodes from zero and observe when the greedy policy starts moving right.",
    explanation:
      "Tabular Q-learning nudges Q(s,a) toward reward + γ max Q(next state, action). Each run starts with zero values, uses learning rate 0.3 and discount 0.9, and ends an episode at the goal or after 30 steps.",
    faq: [
      "Why does the target use the best next action?",
      "Q-learning estimates a greedy target policy even when the behavior policy takes exploratory moves.",
    ],
  },
  {
    title: "Discount factor",
    question: "When is a larger future reward worth waiting for?",
    controls: [
      slider("Discount γ", 0, 1, 0.8, 0.05),
      slider("Future reward delay", 1, 12, 4),
    ],
    run: ([gamma, delay]) => {
      const later = 2 * gamma ** delay;
      return (
        <>
          <Graph
            label="Reward delay vs discounted value"
            traces={[
              {
                label: "Take 1 now",
                points: [
                  [0, 1],
                  [12, 1],
                ],
              },
              {
                label: "Receive 2 after delay",
                points: span(13).map((d) => [d, 2 * gamma ** d]),
              },
              { label: "Selected delay", points: [[delay, later]], dots: true },
            ]}
          />
          <Readout>
            Preferred by discounted return:{" "}
            {later === 1 ? "Tie" : later > 1 ? "Wait" : "Take 1 now"}
          </Readout>
        </>
      );
    },
    challenge: "Find settings where each option wins, then set γ to 1.",
    explanation:
      "A payoff d steps in the future contributes γ raised to d times its face value. Changing γ can reverse the ordering of policies that receive rewards at different times.",
    faq: [
      "Is discounting the same as adding a step penalty?",
      "Discounting scales all future rewards by delay. A step penalty adds an extra reward term to each transition.",
    ],
  },
  {
    title: "Policy learning",
    question:
      "How can the expected return improve an action probability directly?",
    controls: [
      slider("Initial probability of right", 0.05, 0.95, 0.25, 0.05),
      slider("Learning rate", 0.1, 3, 1, 0.1),
      slider("Updates", 0, 40, 15),
    ],
    run: ([initial, rate, steps]) => {
      let logit = Math.log(initial / (1 - initial));
      const points: [number, number][] = [[0, initial]];
      for (let step = 1; step <= steps; step++) {
        const p = 1 / (1 + Math.exp(-logit));
        logit += rate * p * (1 - p) * (0.8 - 0.25);
        points.push([step, 1 / (1 + Math.exp(-logit))]);
      }
      return (
        <>
          <Graph
            label="Update vs probability of right"
            traces={[{ label: "Policy", points }]}
          />
          <Readout>
            Expected final reward{" "}
            {fmt(0.25 + 0.55 * points[points.length - 1][1])}
          </Readout>
        </>
      );
    },
    challenge:
      "Compare a policy that starts mostly left with one that already favors right.",
    explanation:
      "The toy policy parameterizes right-action probability with a sigmoid. The expected reward is 0.25 + 0.55p, so gradient ascent on the policy logit adds a step proportional to 0.55p(1−p). This simulation uses the exact expected gradient in a one-state problem.",
    faq: [
      "How is this different from the Q-learning lesson?",
      "It updates the action probability through a policy parameter. Q-learning estimates action values and can derive a policy from them.",
    ],
  },
  {
    title: "Reward design",
    question: "Can a reward bonus make a detour look attractive?",
    controls: [
      slider("Detour bonus", 0, 3, 0.5, 0.1),
      slider("Move cost", 0, 0.5, 0.1, 0.05),
    ],
    run: ([bonus, cost]) => {
      const direct = 1 - 5 * cost;
      const detour = 1 + bonus - 8 * cost;
      return (
        <>
          <DataTable
            headers={["Route", "Moves", "Goal reward", "Bonus", "Total"]}
            rows={[
              ["Direct", 5, 1, 0, fmt(direct)],
              ["Detour", 8, 1, fmt(bonus), fmt(detour)],
            ]}
          />
          <Readout>
            Higher reward:{" "}
            {Math.abs(direct - detour) < 1e-9
              ? "Tie"
              : direct > detour
                ? "Direct route"
                : "Detour"}
          </Readout>
        </>
      );
    },
    challenge:
      "Make the detour win even though the original task prefers a short path.",
    explanation:
      "Both routes accomplish the goal. The detour takes three extra moves and collects a bonus once. The example isolates how a proxy reward can favor behavior that differs from the intended objective.",
    faq: [
      "How can we spot this during evaluation?",
      "Compare achieved reward with an independent task metric, such as completion rate or path length.",
    ],
  },
];

export default function ReinforcementLab() {
  return (
    <ExperimentChapter
      number={12}
      title="Reinforcement learning"
      lessons={lessons}
    />
  );
}
