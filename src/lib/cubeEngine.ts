import type { Color, CubeState, Face, Move } from './repository/types'

type FaceStickers = CubeState[Face]
type StickerTriple = readonly [number, number, number]

const uniformFace = (color: Color): FaceStickers => [
  color, color, color,
  color, color, color,
  color, color, color,
]

/** The solved cube: white up, green in front. Treat as immutable. */
export const SOLVED_CUBE_STATE: Readonly<CubeState> = {
  U: uniformFace('W'),
  D: uniformFace('Y'),
  F: uniformFace('G'),
  B: uniformFace('B'),
  L: uniformFace('O'),
  R: uniformFace('R'),
}

/** Sticker color hex codes, shared by the 3D cube and the 2D net. */
export const STICKER_COLOR_HEX: Record<Color, string> = {
  W: '#FFFFFF',
  Y: '#FFD500',
  G: '#009B48',
  B: '#0046AD',
  O: '#FF5800',
  R: '#B71234',
}

const rotateFaceCW = (f: FaceStickers): FaceStickers => [
  f[6], f[3], f[0],
  f[7], f[4], f[1],
  f[8], f[5], f[2],
]

// Clockwise 90° turns. Stickers at each entry move to the next one; the last wraps to the first.
const ADJACENT_STICKER_CYCLES: Record<
  Face,
  readonly (readonly [Face, StickerTriple])[]
> = {
  U: [['F', [0, 1, 2]], ['L', [0, 1, 2]], ['B', [0, 1, 2]], ['R', [0, 1, 2]]],
  D: [['F', [6, 7, 8]], ['R', [6, 7, 8]], ['B', [6, 7, 8]], ['L', [6, 7, 8]]],
  R: [['F', [2, 5, 8]], ['U', [2, 5, 8]], ['B', [6, 3, 0]], ['D', [2, 5, 8]]],
  L: [['U', [0, 3, 6]], ['F', [0, 3, 6]], ['D', [0, 3, 6]], ['B', [8, 5, 2]]],
  F: [['U', [6, 7, 8]], ['R', [0, 3, 6]], ['D', [2, 1, 0]], ['L', [8, 5, 2]]],
  B: [['U', [0, 1, 2]], ['L', [6, 3, 0]], ['D', [8, 7, 6]], ['R', [2, 5, 8]]],
}

const cloneCubeState = (state: Readonly<CubeState>): CubeState => ({
  U: [...state.U],
  D: [...state.D],
  F: [...state.F],
  B: [...state.B],
  L: [...state.L],
  R: [...state.R],
})

function turnFaceClockwise(prev: Readonly<CubeState>, face: Face): CubeState {
  const next = cloneCubeState(prev)
  next[face] = rotateFaceCW(prev[face])
  const cycle = ADJACENT_STICKER_CYCLES[face]
  cycle.forEach(([sourceFace, source], step) => {
    const [targetFace, target] = cycle[(step + 1) % cycle.length]
    source.forEach((sourceIndex, i) => {
      next[targetFace][target[i]] = prev[sourceFace][sourceIndex]
    })
  })
  return next
}

/** Applies one move to the cube and returns a new state; the input is not changed. */
export function applyMove(state: Readonly<CubeState>, move: Move): CubeState {
  const face = move[0] as Face
  const modifier = move.slice(1)
  const turns = modifier === '2' ? 2 : modifier === "'" ? 3 : 1
  let next = state
  for (let i = 0; i < turns; i++) next = turnFaceClockwise(next, face)
  return next as CubeState
}

/** Splits scramble text such as "R U2 F'" into moves. Throws on anything that is not a face turn. */
export function parseScrambleMoves(scramble: string): Move[] {
  return scramble
    .split(/\s+/)
    .filter(Boolean)
    .map((token) => {
      if (!/^[UDFBLR]['2]?$/.test(token)) {
        throw new Error(`Invalid cube move in scramble: ${token}`)
      }
      return token as Move
    })
}

/** Returns the cube state reached by applying a scramble to a solved cube. */
export function applyScramble(scramble: string): CubeState {
  return parseScrambleMoves(scramble).reduce<CubeState>(
    applyMove,
    SOLVED_CUBE_STATE as CubeState,
  )
}

/**
 * Maps a cubie's 3D position to its sticker index on an outer face.
 * x, y and z are -1, 0 or 1, with +x = R, +y = U and +z = F.
 */
export function cubieStickerIndex(
  face: Face,
  x: number,
  y: number,
  z: number,
): number {
  switch (face) {
    case 'U':
      return (z + 1) * 3 + (x + 1)
    case 'D':
      return (1 - z) * 3 + (x + 1)
    case 'F':
      return (1 - y) * 3 + (x + 1)
    case 'B':
      return (1 - y) * 3 + (1 - x)
    case 'R':
      return (1 - y) * 3 + (1 - z)
    case 'L':
      return (1 - y) * 3 + (z + 1)
  }
}
