import { applyMove } from './cubeEngine'
import type { CubeState, Face, Move } from './repository/types'

/** A sticker named by its place on the solved cube, such as U4 for the top center. */
export type StickerId = `${Face}${number}`
/** Where every sticker currently is, as face -> index -> the sticker's home. */
export type StickerLayout = Record<Face, StickerId[]>

const FACES: readonly Face[] = ['U', 'D', 'F', 'B', 'L', 'R']

/** The solved cube with every sticker at home. */
export const HOME_STICKER_LAYOUT = Object.fromEntries(
  FACES.map((face) => [
    face,
    Array.from({ length: 9 }, (_, index): StickerId => `${face}${index}`),
  ]),
) as StickerLayout

/** The face a sticker belongs to on the solved cube. */
export const stickerHomeFace = (sticker: StickerId) => sticker[0] as Face

// The scramble engine only moves array entries around, so it works on sticker ids as well as colors.
const turnFace = (layout: StickerLayout, move: Move) =>
  applyMove(layout as unknown as CubeState, move) as unknown as StickerLayout

const rotatedClockwise = (f: StickerId[]) => [6, 3, 0, 7, 4, 1, 8, 5, 2].map((i) => f[i])
const rotatedHalf = (f: StickerId[]) => f.toReversed()
const rotatedCounterclockwise = (f: StickerId[]) => rotatedHalf(rotatedClockwise(f))

const ROTATIONS: Record<'x' | 'y' | 'z', (s: StickerLayout) => StickerLayout> = {
  x: (s) => ({
    U: s.F, B: rotatedHalf(s.U), D: rotatedHalf(s.B), F: s.D,
    R: rotatedClockwise(s.R), L: rotatedCounterclockwise(s.L),
  }),
  y: (s) => ({
    L: s.F, B: s.L, R: s.B, F: s.R,
    U: rotatedClockwise(s.U), D: rotatedCounterclockwise(s.D),
  }),
  z: (s) => ({
    R: rotatedClockwise(s.U), D: rotatedClockwise(s.R),
    L: rotatedClockwise(s.D), U: rotatedClockwise(s.L),
    F: rotatedClockwise(s.F), B: rotatedCounterclockwise(s.B),
  }),
}

/** Center and wide turns, written as a whole cube rotation plus the outer turns that cancel it. */
const COMPOUND_TURNS: Record<string, string> = {
  M: "x' R L'",
  E: "y' U D'",
  S: "z F' B",
  r: 'x L',
  l: "x' R",
  u: 'y D',
  d: "y' U",
  f: 'z B',
  b: "z' F",
}

/** One parsed move of a solving algorithm. Wide moves are normalized to lower case, so Rw is r. */
export interface AlgorithmMove {
  turn: string
  /** Clockwise quarter turns: 1, 2, or 3 for a prime move. */
  quarterTurns: 1 | 2 | 3
}

/** Splits a solving algorithm into moves. Unlike scrambles it may use M, E, S, wide turns and x, y, z. */
export function parseAlgorithm(algorithm: string): AlgorithmMove[] {
  return algorithm
    .split(/\s+/)
    .filter(Boolean)
    .map((token) => {
      const match = /^([UDFBLR]w|[UDFBLRudfblrMESxyz])(2'?|')?$/.exec(token)
      if (!match) throw new Error(`Invalid move in solving algorithm: ${token}`)
      const [, name, modifier = ''] = match
      return {
        turn: name.endsWith('w') ? name[0].toLowerCase() : name,
        quarterTurns: modifier === '' ? 1 : modifier === "'" ? 3 : 2,
      }
    })
}

/** Writes a parsed move back as text, such as R, U' or r2. */
export const formatAlgorithmMove = ({ turn, quarterTurns }: AlgorithmMove) =>
  turn + ['', "'", '2'][quarterTurns === 1 ? 0 : quarterTurns === 3 ? 1 : 2]

/** Applies one algorithm move to a sticker layout and returns a new layout. */
export function applyAlgorithmMove(
  layout: StickerLayout,
  { turn, quarterTurns }: AlgorithmMove,
): StickerLayout {
  let next = layout
  for (let i = 0; i < quarterTurns; i++) {
    if (turn in ROTATIONS) next = ROTATIONS[turn as 'x' | 'y' | 'z'](next)
    else if (turn in COMPOUND_TURNS) next = applyAlgorithm(next, COMPOUND_TURNS[turn])
    else next = turnFace(next, turn as Face)
  }
  return next
}

/** Applies a whole algorithm to a sticker layout. */
export const applyAlgorithm = (layout: StickerLayout, algorithm: string) =>
  parseAlgorithm(algorithm).reduce(applyAlgorithmMove, layout)

/** The algorithm that undoes another one. */
export const invertAlgorithm = (algorithm: string) =>
  parseAlgorithm(algorithm)
    .toReversed()
    .map(({ turn, quarterTurns }) =>
      formatAlgorithmMove({ turn, quarterTurns: (4 - quarterTurns) as 1 | 2 | 3 }),
    )
    .join(' ')

const ALL_CUBE_ORIENTATIONS = ['', 'x', 'x2', "x'", 'z', "z'"].flatMap((tilt) =>
  ['', 'y', 'y2', "y'"].map((spin) => applyAlgorithm(HOME_STICKER_LAYOUT, `${tilt} ${spin}`)),
)

/** The position an algorithm solves, held so that every center starts at home. */
export function layoutSolvedBy(algorithm: string): StickerLayout {
  const inverse = invertAlgorithm(algorithm)
  for (const orientation of ALL_CUBE_ORIENTATIONS) {
    const layout = applyAlgorithm(orientation, inverse)
    if (FACES.every((face) => layout[face][4] === `${face}4`)) return layout
  }
  throw new Error(`No cube orientation starts solving algorithm: ${algorithm}`)
}
