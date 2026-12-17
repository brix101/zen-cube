# Zen Cube

Ad-free 3x3 speedcubing timer, scramble preview and solving guide. A static site with no server and no accounts. `README.md` covers features, commands and folders.

## Before you finish

Run all three. They must pass:

```bash
pnpm test && pnpm typecheck && pnpm build
```

For UI changes, also look at the page at desktop and phone widths (390 and 320px), in both themes.

**Every push to `main` deploys to the live site.** Commit and push only when asked. Work directly on `main`.

## Rules that must not break

1. **The running clock never goes in Zustand or React state.** `requestAnimationFrame` writes `performance.now()` differences to a ref's `textContent`. The store holds only `timerStatus`.
2. **Components never use `localStorage`.** Solves and sessions go through the async `CubeRepository`, used by `useCubeStore`, so cloud sync can be added without UI changes. Zustand `persist` is only for `useSettingsStore`.
3. **No GPU work during a solve.** The 3D canvas keeps `frameloop="demand"`.
4. **Stored records stay ready for sync.** `Solve` and `Session` use `crypto.randomUUID()`, ISO 8601 times and `deletedAt` soft deletes. `Solve` also has `syncedAt: null`. Data sits in an envelope with `schemaVersion: 1`. Changing the shape needs a new version and a migration.
5. **Do not improvise sticker indices.** `ADJACENT_STICKER_CYCLES` and `cubieStickerIndex` in `src/lib/cubeEngine.ts` are checked against a separate geometric model in the tests. Both cube views depend on them.

## Domain facts

- Scrambles assume white on top (`U`) and green in front (`F`), with red on the right. Each face is numbered 0 to 8, row by row, looking straight at it.
- Guide pages hold **yellow on top**, except the white corners step and the two intro sections (cube parts and letters). Use `YELLOW_ON_TOP_COLORS` or `WHITE_ON_TOP_COLORS`.
- Scrambles have 20 moves, with no repeated face and no `R L R` style cancellation.
- Ao5, Ao12 and Ao100 drop `ceil(N * 0.05)` solves from each end. More DNFs than that makes the average a DNF.
- Inspection: starting after 15s adds +2, after 17s is a DNF.

## Guide content

- The beginner guide is for someone who has never solved a cube. Use plain words and short sentences, and show every turn as a picture.
- Cases live in `src/lib/solvingAlgorithms.ts`, and beginner steps in `src/lib/beginnerSteps.ts`. Pictures are generated from the algorithms, so never draw a case by hand.
- Never add or change an algorithm from memory alone. The tests in `solvingAlgorithms.test.ts` must prove it does what the page says.
- Keep the sources in `GuideSources.tsx` in step with the content.

## UI

- shadcn components on **Base UI, not Radix**: use `render={<Button />}` instead of `asChild`, and `data-open` / `data-checked` style attributes.
- Add components with `pnpm dlx shadcn@latest add -c . <name>`, then replace any `transition-all` with the properties that change.
- Import `cn` from the `cn` package.
- The cube is the only strong color. Everything else is neutral, with an off-white primary. Amber and green belong to the timer.
- Gray stickers use `UNIMPORTANT_STICKER_COLOR`, so they are never mistaken for white.
- Sentence case, no exclamation marks, no emoji. Touch targets are about 40px through `pointer-coarse:`.
- Timer position must not move when the scramble changes.

## Code

- Exported names are 2 to 4 words with a domain word, such as `trimmedAverageOfLast`. Each export gets a one-line doc comment.
- Error messages start with a unique, searchable phrase.
- `src/routeTree.gen.ts` is generated. Do not edit it.
- Use pnpm, at the version in `packageManager`.

## Known and harmless

- `THREE.Clock has been deprecated` in the console comes from React Three Fiber, not from this code.
- The build warns about a chunk over 500 kB. That is three.js, which loads separately from the timer.
