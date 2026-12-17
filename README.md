# Zen Cube

An ad-free 3x3 speedcubing timer with a guide for learning to solve the cube.

**Live site:** https://zen-cube.brixyz.workers.dev

## What it does

**Timer**

- Hold Space, or touch and hold on a phone, then let go to start. Any key or tap stops it
- Random 20-move scrambles, shown as a 3D cube you can drag and as a flat net
- Optional 15 second inspection, with +2 and DNF added for a late start
- Personal best, session mean, Ao5, Ao12, Ao100 and a progress chart
- Sessions, +2 and DNF penalties, and undo after deleting a solve
- Dark and light themes

**Guide**

- [`/guide`](https://zen-cube.brixyz.workers.dev/guide): solve your first cube in 8 steps, with a picture for every turn
- [`/guide/algorithms`](https://zen-cube.brixyz.workers.dev/guide/algorithms): 2-look (16 cases), F2L (41), OLL (57) and PLL (21)

## Your data

There is no account and no server. Solves are saved in your browser, so they stay on that device and are lost if you clear its site data. Use **Settings > Export JSON** to back them up or move them to another browser.

## Run it locally

You need Node.js 22 or newer and [pnpm](https://pnpm.io).

```bash
pnpm install
pnpm dev
```

Then open http://localhost:3000.

| Command | What it does |
| --- | --- |
| `pnpm dev` | Starts the development server |
| `pnpm test` | Runs the tests |
| `pnpm typecheck` | Checks the types |
| `pnpm build` | Builds the site into `dist` |
| `pnpm preview` | Serves the built site |
| `pnpm run deploy` | Builds and deploys to Cloudflare by hand |

## Deploy

The site is hosted as static files on Cloudflare Workers, set up in `wrangler.jsonc`. Every push to `main` builds and deploys it automatically.

To deploy by hand instead, log in once and run the deploy command:

```bash
pnpm exec wrangler login
pnpm run deploy
```

Keep the `run`: plain `pnpm deploy` is a different, built-in pnpm command.

## How it is built

React, TypeScript, Vite, TanStack Router, Tailwind CSS, shadcn components on Base UI, Zustand, React Three Fiber and Recharts.

| Path | What is in it |
| --- | --- |
| `src/routes` | The pages |
| `src/components` | UI, grouped by feature |
| `src/lib` | Cube engine, scrambler, averages, timer and guide content |
| `src/lib/repository` | Loading and saving solves |
| `src/stores` | App state and device settings |
| `src/__tests__` | Tests |

Two rules to keep:

- The running clock is written straight to the page, never to React state or a store, so the timer stays smooth.
- Components never touch `localStorage`. Solves go through `CubeRepository`, so storage can be replaced later.

The tests check that every F2L, OLL and PLL case is distinct and leaves solved pieces alone, and that the beginner steps do what they say.

## Sources

- [Rubik's 3x3 Solve Guide](https://cdn.shopify.com/s/files/1/0881/0899/0813/files/Rubiks-3x3-Solve-Guide.pdf) (PDF): the beginner method, with the white corner turns simplified
- [SolveTheCube](https://solvethecube.com/algorithms): used to check OLL and PLL case numbers and names
- [WCA Regulations, article 12](https://www.worldcubeassociation.org/regulations/#article-12-notation): move notation
- [Speedsolving Wiki](https://www.speedsolving.com/wiki/index.php/CFOP_method): further reading

The design skill in `.claude/skills/unslop` is by Damir Sokolovsky ([heydamir/unslop](https://github.com/heydamir/unslop)), under CC BY 4.0.

Zen Cube is not connected to Rubik's or the World Cube Association.
