import type { AlgorithmMove } from './algorithmEngine'
import type { Face } from './repository/types'

/** Which way a layer moves, as seen by someone looking at the front face. */
export type TurnDirection =
  | 'up'
  | 'down'
  | 'left'
  | 'right'
  | 'clockwise'
  | 'counterclockwise'

/**
 * The layers a move turns. Columns count from the left, rows from the top, and
 * depth from the front, each 0 to 2.
 */
export interface TurnedLayers {
  axis: 'column' | 'row' | 'depth'
  positions: readonly number[]
}

/** One entry of the move guide. Its prime move turns the same layers the other way. */
export interface GuideMove {
  /** Notation without a modifier, such as R, M, Rw or x. */
  notation: string
  /** Another common way to write the same move, such as r for Rw. */
  alias?: string
  layerName: string
  layers: TurnedLayers
  direction: TurnDirection
}

/** The direction each face turns, seen from the front. B looks reversed because it faces away. */
export const FACE_TURN_DIRECTION: Record<Face, TurnDirection> = {
  R: 'up',
  L: 'down',
  U: 'left',
  D: 'right',
  F: 'clockwise',
  B: 'counterclockwise',
}

/** The direction of the prime move, such as R' for R. */
export const REVERSED_TURN_DIRECTION: Record<TurnDirection, TurnDirection> = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
  clockwise: 'counterclockwise',
  counterclockwise: 'clockwise',
}

const column = (...positions: number[]): TurnedLayers => ({ axis: 'column', positions })
const row = (...positions: number[]): TurnedLayers => ({ axis: 'row', positions })
const depth = (...positions: number[]): TurnedLayers => ({ axis: 'depth', positions })

/** Outer layer turns. Scrambles use only these. */
export const FACE_MOVES: readonly GuideMove[] = [
  { notation: 'R', layerName: 'Right', layers: column(2), direction: FACE_TURN_DIRECTION.R },
  { notation: 'L', layerName: 'Left', layers: column(0), direction: FACE_TURN_DIRECTION.L },
  { notation: 'U', layerName: 'Top', layers: row(0), direction: FACE_TURN_DIRECTION.U },
  { notation: 'D', layerName: 'Bottom', layers: row(2), direction: FACE_TURN_DIRECTION.D },
  { notation: 'F', layerName: 'Front', layers: depth(0), direction: FACE_TURN_DIRECTION.F },
  { notation: 'B', layerName: 'Back', layers: depth(2), direction: FACE_TURN_DIRECTION.B },
]

/** Center layer (slice) turns. By convention M follows L, E follows D and S follows F. */
export const SLICE_MOVES: readonly GuideMove[] = [
  { notation: 'M', layerName: 'Between left and right', layers: column(1), direction: FACE_TURN_DIRECTION.L },
  { notation: 'E', layerName: 'Between top and bottom', layers: row(1), direction: FACE_TURN_DIRECTION.D },
  { notation: 'S', layerName: 'Between front and back', layers: depth(1), direction: FACE_TURN_DIRECTION.F },
]

/** Wide turns: an outer layer together with the center layer next to it. */
export const WIDE_MOVES: readonly GuideMove[] = [
  { notation: 'Rw', alias: 'r', layerName: 'Right two', layers: column(1, 2), direction: FACE_TURN_DIRECTION.R },
  { notation: 'Lw', alias: 'l', layerName: 'Left two', layers: column(0, 1), direction: FACE_TURN_DIRECTION.L },
  { notation: 'Uw', alias: 'u', layerName: 'Top two', layers: row(0, 1), direction: FACE_TURN_DIRECTION.U },
  { notation: 'Dw', alias: 'd', layerName: 'Bottom two', layers: row(1, 2), direction: FACE_TURN_DIRECTION.D },
  { notation: 'Fw', alias: 'f', layerName: 'Front two', layers: depth(0, 1), direction: FACE_TURN_DIRECTION.F },
  { notation: 'Bw', alias: 'b', layerName: 'Back two', layers: depth(1, 2), direction: FACE_TURN_DIRECTION.B },
]

/** Whole cube rotations. x follows R, y follows U and z follows F. */
export const ROTATION_MOVES: readonly GuideMove[] = [
  { notation: 'x', layerName: 'Tip it up or down', layers: column(0, 1, 2), direction: FACE_TURN_DIRECTION.R },
  { notation: 'y', layerName: 'Spin it left or right', layers: row(0, 1, 2), direction: FACE_TURN_DIRECTION.U },
  { notation: 'z', layerName: 'Roll it sideways', layers: depth(0, 1, 2), direction: FACE_TURN_DIRECTION.F },
]

const PLAIN_TURN_NAME: Record<string, string> = {
  R: 'Right side', L: 'Left side', U: 'Top', D: 'Bottom', F: 'Front', B: 'Back',
  M: 'Middle', E: 'Middle', S: 'Middle',
  r: 'Right two', l: 'Left two', u: 'Top two', d: 'Bottom two', f: 'Front two', b: 'Back two',
  x: 'Whole cube', y: 'Whole cube', z: 'Whole cube',
}

const GUIDE_MOVE_BY_TURN = new Map(
  [...FACE_MOVES, ...SLICE_MOVES, ...WIDE_MOVES, ...ROTATION_MOVES].map((move) => [
    move.alias ?? move.notation,
    move,
  ]),
)

/** What to draw and say for one move of an algorithm: the layers, the arrow and plain words. */
export function describeAlgorithmMove({ turn, quarterTurns }: AlgorithmMove) {
  const move = GUIDE_MOVE_BY_TURN.get(turn)
  if (!move) throw new Error(`No turn direction for move: ${turn}`)
  const direction =
    quarterTurns === 3 ? REVERSED_TURN_DIRECTION[move.direction] : move.direction
  const isSideways = direction === 'left' || direction === 'right'
  return {
    layers: move.layers,
    direction,
    words: `${PLAIN_TURN_NAME[turn]} ${isSideways ? 'to the ' : ''}${direction}${quarterTurns === 2 ? ', twice' : ''}`,
  }
}
