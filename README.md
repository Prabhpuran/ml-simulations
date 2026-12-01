# ML Playground

An interactive machine-learning curriculum that runs locally in your browser. Chapters 1–13 include simulations, explanations, and FAQs.

## Run locally

```sh
bun install
bun run dev
```

Open http://localhost:3000. Stop the server with Ctrl+C. All simulation calculations run in the browser.

Run `bun run typecheck` to check types. To generate a static site in `out/`, first stop the development server, then run `bun run build`. Start the development server again after the build finishes.
