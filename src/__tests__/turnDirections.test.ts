import { expect, it } from 'vitest'
import { SOLVED_CUBE_STATE, applyMove } from '@/lib/cubeEngine'
import type { Color, CubeState, Face, Move } from '@/lib/repository/types'
import {
  FACE_TURN_DIRECTION,
  REVERSED_TURN_DIRECTION,
  type TurnDirection,
} from '@/lib/turnDirections'

/** Reads the direction off the cube: where do the front (or, for F and B, top) stickers go? */
function observedDirection(move: Move): TurnDirection {
  const next = applyMove(SOLVED_CUBE_STATE as CubeState, move)
  const isDepthLayer = move[0] === 'F' || move[0] === 'B'
  const moved: Color = isDepthLayer ? 'W' : 'G'
  if (next.R.includes(moved)) return isDepthLayer ? 'clockwise' : 'right'
  if (next.L.includes(moved)) return isDepthLayer ? 'counterclockwise' : 'left'
  return next.U.includes(moved) ? 'up' : 'down'
}

it.each(Object.entries(FACE_TURN_DIRECTION) as [Face, TurnDirection][])(
  'the guide arrow for %s matches the cube',
  (face, direction) => {
    expect(observedDirection(face)).toBe(direction)
    expect(observedDirection(`${face}'`)).toBe(REVERSED_TURN_DIRECTION[direction])
  },
)
