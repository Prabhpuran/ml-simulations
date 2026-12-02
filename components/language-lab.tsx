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

const split = (input: string): string[] =>
  input.match(/[\p{L}\p{N}]+|[^\s\p{L}\p{N}]/gu) ?? [];
const dot = (a: number[], b: number[]) =>
  a.reduce((sum, x, i) => sum + x * b[i], 0);
const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));
function softmax(logits: number[]) {
  const peak = Math.max(...logits);
  const weights = logits.map((x) => Math.exp(x - peak));
  const sum = weights.reduce((a, b) => a + b, 0);
  return weights.map((w) => w / sum);
}

function Tokenizer() {
  const [text, setText] = useState("Machine learning is interesting!");
  const tokens = split(text);
  return (
    <>
      <label className="foundation-select">
        Text
        <textarea
          value={text}
          maxLength={500}
          onChange={(e) => setText(e.target.value)}
          rows={4}
          style={{ display: "block", width: "100%", marginTop: 8 }}
        />
      </label>
      <p style={{ overflowWrap: "anywhere" }}>{tokens.join(" · ")}</p>
      <Readout>
        {tokens.length} tokens in the word-and-punctuation split
      </Readout>
    </>
  );
}

const words = ["cat", "dog", "bird", "fox", "cloud", "tree"];
const logits = [2.4, 2, 1.4, 0.8, 0.2, -0.4];
const percent = (value: number) => fmt(100 * value) + "%";
const vector = (v: number[]) => "[" + v.map(fmt).join(", ") + "]";
const tokens = ["I", "like", "cats", "today"];
const vectors = [
  [1, 0],
  [0.5, 1],
  [1, 1],
  [0, 0.5],
];
function attention(query: number[], rows: number[][], count: number) {
  const keys = rows.slice(0, count).map(([x, y]) => [x + 0.25 * y, y]);
  const values = rows.slice(0, count).map(([x, y]) => [y, x - y]);
  const scores = keys.map((k) => dot(query, k) / Math.sqrt(2));
  const weights = softmax(scores);
  const output = [
    dot(
      weights,
      values.map((v) => v[0]),
    ),
    dot(
      weights,
      values.map((v) => v[1]),
    ),
  ];
  return { keys, values, scores, weights, output };
}

const lessons: Experiment[] = [
  {
    title: "Tokenization",
    question: "How can text be divided into smaller units?",
    controls: [],
    run: () => <Tokenizer />,
    challenge:
      "Try punctuation and multiple languages. Compare the result with a split on spaces alone.",
    explanation:
      "This illustration separates runs of letters or numbers from punctuation and drops whitespace. Model tokenizers typically use a fixed vocabulary of subwords or byte sequences, which lets them represent unfamiliar words. The count here describes this splitter only.",
    faq: [
      "Can one word occupy several tokens?",
      "Yes. A subword tokenizer can split an unfamiliar word into pieces already present in its vocabulary.",
    ],
  },
  {
    title: "Word embeddings",
    question: "How do angles measure similarity between words?",
    controls: [
      slider("Cat-like component", 0, 1, 0.7, 0.05),
      slider("Weather-like component", 0, 1, 0.3, 0.05),
    ],
    run: ([x, y]) => {
      const items = [
        [1, 0.1],
        [0.9, 0.2],
        [0.1, 1],
        [0.25, 0.8],
      ];
      return (
        <DataTable
          headers={["Word", "Illustrative vector", "Cosine to query"]}
          rows={items.map((v, i) => [
            ["cat", "dog", "cloud", "rain"][i],
            vector(v),
            fmt(dot(v, [x, y]) / (Math.hypot(...v) * Math.hypot(x, y))),
          ])}
        />
      );
    },
    challenge:
      "Change the direction of the query, then double both components where possible. Compare the cosine scores.",
    explanation:
      "Cosine similarity divides the dot product by both vector lengths. These fixed two-dimensional vectors make the calculation visible. Learned word embeddings derive their geometry from a training objective and often use many dimensions.",
    faq: [
      "Why is the zero query undefined?",
      "It has zero length and no direction, so cosine similarity cannot be calculated.",
    ],
  },
  {
    title: "Sequence models",
    question: "How much of an earlier input survives in a recurrent state?",
    controls: [
      slider("Memory weight", 0, 1, 0.6, 0.05),
      slider("First input", -2, 2, 2, 0.1),
      slider("Steps", 1, 8, 6),
    ],
    run: ([decay, first, steps]) => {
      let hidden = 0;
      const points = span(steps).map((i) => {
        hidden = Math.tanh(
          decay * hidden + (i === 0 ? first : i === 3 ? -0.8 : 0),
        );
        return [i + 1, hidden] as [number, number];
      });
      return (
        <Graph
          label="Sequence step vs hidden state"
          traces={[{ label: "Recurrent state", points }]}
        />
      );
    },
    challenge:
      "Set memory to zero and then close to one. Inspect what happens after the first input.",
    explanation:
      "A recurrent network updates a shared hidden state at each time step. Here the update is tanh(memory × previous state + input), with a second pulse at step four. Earlier inputs affect later states through this recurrence.",
    faq: [
      "Why use tanh?",
      "It adds nonlinearity and keeps the scalar state bounded between −1 and 1.",
    ],
  },
  {
    title: "Attention",
    question: "How does a query combine information from several items?",
    controls: [
      slider("Query component 1", -3, 3, 2, 0.1),
      slider("Query component 2", -3, 3, 0, 0.1),
    ],
    run: ([x, y]) => {
      const result = attention([x, y], vectors, 4);
      return (
        <>
          <DataTable
            headers={["Token", "Key", "Weight"]}
            rows={tokens.map((t, i) => [
              t,
              vector(result.keys[i]),
              percent(result.weights[i]),
            ])}
          />
          <Readout>Weighted value {vector(result.output)}</Readout>
        </>
      );
    },
    challenge:
      "Set both query components to zero, then increase one. Compare the attention weights.",
    explanation:
      "Scaled dot-product attention scores keys against a query and normalizes those scores with softmax. The resulting weights multiply value vectors, which can carry different information from the keys.",
    faq: [
      "What happens when all scores are equal?",
      "Softmax assigns each available item the same weight.",
    ],
  },
  {
    title: "Self-attention",
    question: "How does a token attend to tokens in its own sequence?",
    controls: [
      slider("Query position", 1, 4, 3),
      slider("Causal mask (0 or 1)", 0, 1, 1),
    ],
    run: ([position, causal]) => {
      const query = vectors[position - 1];
      const result = attention(
        query,
        vectors,
        causal ? position : tokens.length,
      );
      return (
        <>
          <DataTable
            headers={["Token", "Key", "Value", "Weight"]}
            rows={tokens.map((t, i) =>
              i < result.weights.length
                ? [
                    t,
                    vector(result.keys[i]),
                    vector(result.values[i]),
                    percent(result.weights[i]),
                  ]
                : [t, "—", "—", "Masked"],
            )}
          />
          <Readout>
            {tokens[position - 1]} uses query {vector(query)} →{" "}
            {vector(result.output)}
          </Readout>
        </>
      );
    },
    challenge:
      "Select the second token and toggle the mask. Which tokens can affect its output?",
    explanation:
      "Self-attention gets queries, keys, and values from the same sequence. This toy head uses fixed projections. A causal mask excludes later tokens from the softmax so a decoder cannot read future positions.",
    faq: [
      "Why use different projections for Q, K, and V?",
      "The model can learn different representations for matching tokens and for carrying information.",
    ],
  },
  {
    title: "Transformer block",
    question: "What changes at each stage of a decoder block?",
    controls: [
      slider("Token position", 1, 4, 3),
      slider("Feed-forward gain", 0, 2, 1, 0.1),
    ],
    run: ([position, gain]) => {
      const input = vectors[position - 1];
      const norm = (v: number[]) => {
        const mean = (v[0] + v[1]) / 2;
        return v.map((x) => (x - mean) / Math.sqrt((v[0] - mean) ** 2 + 1e-5));
      };
      const attentionOutput = attention(
        norm(input),
        vectors.map(norm),
        position,
      ).output;
      const residual = input.map((x, i) => x + attentionOutput[i]);
      const normalized = norm(residual);
      const feed = [Math.max(0, normalized[0]), Math.max(0, normalized[1])].map(
        (x) => gain * x,
      );
      const output = residual.map((x, i) => x + feed[i]);
      return (
        <DataTable
          headers={["Stage", "Vector"]}
          rows={[
            ["Input", vector(input)],
            ["Layer norm", vector(norm(input))],
            ["Causal attention", vector(attentionOutput)],
            ["First residual", vector(residual)],
            ["Layer norm", vector(normalized)],
            ["Feed-forward", vector(feed)],
            ["Block output", vector(output)],
          ]}
        />
      );
    },
    challenge:
      "Set feed-forward gain to zero. Compare the final output to the first residual.",
    explanation:
      "This small pre-norm block normalizes each token before attention and again before a token-wise feed-forward operation. Each sublayer adds its result to the residual stream. The example uses one fixed head and a simplified ReLU feed-forward map.",
    faq: [
      "Which stage moves information between tokens?",
      "Attention mixes information across allowed positions. The feed-forward stage transforms each position separately.",
    ],
  },
  {
    title: "Next-token prediction",
    question: "How does changing the preceding word change predictions?",
    controls: [slider("Context (1: the, 2: a, 3: friendly)", 1, 3, 1)],
    run: ([choice]) => {
      const context = ["the", "a", "friendly"][choice - 1];
      const corpus = [
        "the cat",
        "the cat",
        "the bird",
        "the tree",
        "a bird",
        "a fox",
        "a tree",
        "friendly dog",
        "friendly dog",
        "friendly cat",
      ];
      const counts = words.map(
        (w) => corpus.filter((pair) => pair === context + " " + w).length,
      );
      const total = counts.reduce((a, b) => a + b, 0);
      return (
        <DataTable
          headers={["After “" + context + "”", "Bigram count", "Probability"]}
          rows={words.map((w, i) => [
            w,
            counts[i],
            percent((counts[i] + 1) / (total + words.length)),
          ])}
        />
      );
    },
    challenge:
      "Switch from “the” to “friendly” and find which candidate becomes most likely.",
    explanation:
      "This bigram predictor learns conditional frequencies from a tiny corpus. Add-one smoothing reserves probability for unseen pairs. Neural language models instead use learned features from longer contexts to compute logits.",
    faq: [
      "Why can an unseen pair have positive probability?",
      "Add-one smoothing gives every candidate one extra count before normalization.",
    ],
  },
  {
    title: "Sampling strategies",
    question: "How do decoding controls change what gets sampled?",
    controls: [
      slider("Temperature", 0.1, 2, 1, 0.1),
      slider("Top-k", 1, 6, 6),
      slider("Top-p", 0.1, 1, 1, 0.05),
      slider("Draw sequence", 1, 100, 1),
    ],
    action: {
      label: "Sample again",
      update: (v) => [...v.slice(0, 3), (v[3] % 100) + 1],
    },
    run: ([temperature, k, p, draw]) => {
      const base = softmax(logits.map((x) => x / temperature));
      const topKMass = base.slice(0, k).reduce((a, b) => a + b, 0);
      let cumulative = 0;
      const retained = base.map((weight, i) => {
        if (i >= k || cumulative >= p) return 0;
        cumulative += weight / topKMass;
        return weight;
      });
      const mass = retained.reduce((a, b) => a + b, 0);
      const distribution = retained.map((x) => x / mass);
      const sample = seeded(draw * 131071)();
      let running = 0;
      const winner = distribution.findIndex(
        (weight) => (running += weight) > sample,
      );
      return (
        <>
          <DataTable
            headers={["Candidate", "After temperature", "After filtering"]}
            rows={words.map((w, i) => [
              w,
              percent(base[i]),
              percent(distribution[i]),
            ])}
          />
          <Readout>Sampled token {words[winner]}</Readout>
        </>
      );
    },
    challenge:
      "Set top-k to 1 and draw several times. Then restore all candidates and raise the temperature.",
    explanation:
      "Temperature rescales fixed illustrative logits. This experiment keeps the highest k candidates, renormalizes them, then retains the shortest prefix whose cumulative mass reaches top-p. A seeded draw chooses from the final renormalized distribution.",
    faq: [
      "Do all libraries combine top-k and top-p this way?",
      "Filtering order and normalization conventions can vary.",
    ],
  },
  {
    title: "Context windows",
    question: "Which earlier tokens can a decoder use?",
    controls: [
      slider("Context budget (tokens)", 2, 10, 4),
      slider("Sequence position", 1, 10, 10),
    ],
    run: ([budget, pos]) => {
      const story = [
        "key",
        "is",
        "under",
        "the",
        "mat",
        "then",
        "we",
        "walk",
        "back",
        "home",
      ];
      const visible = story.slice(Math.max(0, pos - budget), pos);
      return (
        <>
          <Readout>Visible context: {visible.join(" ")}</Readout>
          <p>
            Excluded earlier:{" "}
            {story.slice(0, Math.max(0, pos - budget)).join(" ") || "None"}
          </p>
        </>
      );
    },
    challenge:
      "Shrink the budget at the end of the sequence until the word “key” disappears.",
    explanation:
      "A context window limits the tokens used for a prediction. This toy sliding window keeps the most recent positions. Applications may instead truncate selectively, retrieve relevant text, or summarize earlier material.",
    faq: [
      "Does a large context guarantee recall?",
      "No. A token can be available to the model without being used reliably.",
    ],
  },
  {
    title: "Retrieval-augmented generation",
    question: "How does retrieval change the evidence supplied to a generator?",
    controls: [
      slider("Question (1: moon, 2: plants, 3: oceans)", 1, 3, 1),
      slider("Passages to retrieve", 1, 3, 1),
    ],
    run: ([choice, k]) => {
      const query = [
        "moon orbit earth",
        "plants sunlight energy",
        "oceans salt water",
      ][choice - 1];
      const docs = [
        "The moon orbits Earth once per month.",
        "Plants use sunlight to make sugars.",
        "Oceans contain salt water.",
        "Earth and its moon are in the solar system.",
      ];
      const ranked = docs
        .map((doc) => ({
          doc,
          score: query
            .split(" ")
            .filter((w) => split(doc.toLowerCase()).includes(w)).length,
        }))
        .sort((a, b) => b.score - a.score)
        .slice(0, k);
      return (
        <>
          <Readout>Query words: {query}</Readout>
          <DataTable
            headers={["Passage sent to the answer stage", "Matching words"]}
            rows={ranked.map(({ doc, score }) => [doc, score])}
          />
          <p className="foundation-note">
            Example extractive answer: {ranked[0].doc}
          </p>
        </>
      );
    },
    challenge:
      "Increase the passage budget. Which additions are relevant and which introduce unrelated material?",
    explanation:
      "Retrieval-augmented generation searches a collection, ranks passages, and includes selected evidence in a prompt before generation. This toy pipeline ranks a tiny corpus by keyword overlap and copies its highest-ranked passage as the answer. A generative system can synthesize an answer from the retrieved context.",
    faq: [
      "Does retrieval guarantee a correct answer?",
      "No. Search can miss evidence, and a generator can still misunderstand the retrieved text.",
    ],
  },
  {
    title: "Fine-tuning and adaptation",
    question: "How does adapting a pretrained weight change predictions?",
    controls: [
      slider("Fine-tuning steps", 0, 20, 5),
      slider("Learning rate", 0.05, 1, 0.3, 0.05),
    ],
    run: ([steps, rate]) => {
      let weight = 1.5;
      const trace: [number, number][] = [[0, sigmoid(weight)]];
      for (let i = 1; i <= steps; i++) {
        weight -= rate * sigmoid(weight);
        trace.push([i, sigmoid(weight)]);
      }
      return (
        <>
          <Graph
            label="Adaptation step vs probability for a positive feature"
            traces={[{ label: "Positive probability", points: trace }]}
          />
          <Readout>Starting weight 1.50 · Adapted weight {fmt(weight)}</Readout>
        </>
      );
    },
    challenge:
      "Train longer on the reversed label. At what point does the predicted class change?",
    explanation:
      "Fine-tuning starts from existing weights and updates them on new examples. This toy classifier has one pretrained scalar weight. For target zero at input one, the binary cross-entropy gradient is the predicted probability, so repeated updates lower it.",
    faq: [
      "Can adaptation hurt the original task?",
      "Yes. Updates may improve the new task while degrading performance on earlier data.",
    ],
  },
  {
    title: "Diffusion models",
    question: "How does a diffusion schedule mix signal and noise?",
    controls: [
      slider("Denoising steps", 0, 20, 0),
      slider("Noise sequence", 1, 30, 1),
    ],
    run: ([steps, seed]) => {
      const random = seeded(seed * 307);
      const retained = steps / 20;
      const pixels = span(49).map((i) => {
        const target =
          ((i % 7) - 3) ** 2 + (Math.floor(i / 7) - 3) ** 2 <= 5 ? 1 : 0;
        const noise =
          Math.sqrt(-2 * Math.log(1 - random())) *
          Math.cos(2 * Math.PI * random());
        return Math.min(
          1,
          Math.max(
            0,
            0.5 +
              0.45 *
                (Math.sqrt(retained) * (2 * target - 1) +
                  Math.sqrt(1 - retained) * noise),
          ),
        );
      });
      return (
        <>
          <div
            className="vision-grid"
            style={{ gridTemplateColumns: "repeat(7,1fr)" }}
            role="img"
            aria-label="Toy diffusion image"
          >
            {pixels.map((p, i) => (
              <div
                className="vision-field"
                key={i}
                style={{ background: "rgba(36,76,58," + p + ")" }}
              />
            ))}
          </div>
          <Readout>Signal coefficient squared {percent(retained)}</Readout>
        </>
      );
    },
    challenge:
      "Choose a different noise sequence and step toward the same target shape.",
    explanation:
      "A forward diffusion schedule progressively mixes signal with Gaussian noise. Generation learns a reverse process to infer structure from noisy inputs. This illustration traverses an analytic forward schedule backward using a known target and a fixed noise draw. It visualizes noise levels without a learned denoiser.",
    faq: [
      "Does a real diffusion sampler start with access to its target?",
      "No. It starts from noise and uses a trained model to estimate reverse steps.",
    ],
  },
];

export default function LanguageLab() {
  return (
    <ExperimentChapter
      number={10}
      title="Language models and generative AI"
      lessons={lessons}
    />
  );
}
