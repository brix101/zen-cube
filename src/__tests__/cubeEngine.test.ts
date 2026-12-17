import { describe, expect, it } from 'vitest'
import {
  SOLVED_CUBE_STATE,
  applyMove,
  applyScramble,
  cubieStickerIndex,
  parseScrambleMoves,
} from '@/lib/cubeEngine'
import type { Color, CubeState, Face, Move } from '@/lib/repository/types'

const FACES: Face[] = ['U', 'D', 'L', 'R', 'F', 'B']
type Vector = [number, number, number]

const FACE_NORMAL: Record<Face, Vector> = {
  U: [0, 1, 0],
  D: [0, -1, 0],
  F: [0, 0, 1],
  B: [0, 0, -1],
  R: [1, 0, 0],
  L: [-1, 0, 0],
}

const dot = (a: Vector, b: Vector) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

/** Rotates v by 90° clockwise as seen from outside, looking at the face with normal n. */
function rotateClockwise(v: Vector, n: Vector): Vector {
  const along = dot(v, n)
  const cross: Vector = [
    v[1] * n[2] - v[2] * n[1],
    v[2] * n[0] - v[0] * n[2],
    v[0] * n[1] - v[1] * n[0],
  ]
  // `|| 0` turns -0 into 0.
  return [0, 1, 2].map((i) => cross[i] + along * n[i] || 0) as Vector
}

const faceWithNormal = (v: Vector) =>
  FACES.find((face) => dot(FACE_NORMAL[face], v) === 1)!

/** A cube where every sticker is unique, so any wrong index shows up. */
const labelledCube = Object.fromEntries(
  FACES.map((face) => [
    face,
    Array.from({ length: 9 }, (_, i) => `${face}${i}` as unknown as Color),
  ]),
) as CubeState

describe('cube engine', () => {
  it.each(FACES)('%s applied 4 times returns to the start', (face) => {
    let state = labelledCube
    for (let i = 0; i < 4; i++) state = applyMove(state, face)
    expect(state).toEqual(labelledCube)
  })

  it.each(FACES)("%s then %s' returns to the start", (face) => {
    const turned = applyMove(labelledCube, face)
    expect(turned).not.toEqual(labelledCube)
    expect(applyMove(turned, `${face}'`)).toEqual(labelledCube)
  })

  it.each(FACES)('%s2 equals two quarter turns', (face) => {
    expect(applyMove(labelledCube, `${face}2`)).toEqual(
      applyMove(applyMove(labelledCube, face), face),
    )
  })

  // Turning a face the wrong way would still pass every cycle test above.
  it.each(FACES)('%s matches a physical clockwise rotation in 3D', (turned) => {
    const next = applyMove(labelledCube, turned)
    const axis = FACE_NORMAL[turned]
    const coordinates = [-1, 0, 1]
    for (const x of coordinates)
      for (const y of coordinates)
        for (const z of coordinates)
          for (const face of FACES) {
            const position: Vector = [x, y, z]
            if (dot(position, FACE_NORMAL[face]) !== 1) continue
            const moves = dot(position, axis) === 1
            const target = moves ? rotateClockwise(position, axis) : position
            const targetFace = moves
              ? faceWithNormal(rotateClockwise(FACE_NORMAL[face], axis))
              : face
            expect(next[targetFace][cubieStickerIndex(targetFace, ...target)]).toBe(
              labelledCube[face][cubieStickerIndex(face, x, y, z)],
            )
          }
  })

  it('returns to solved after 6 sexy moves', () => {
    expect(applyScramble("R U R' U' ".repeat(6))).toEqual(SOLVED_CUBE_STATE)
  })

  it('returns to solved after 2 T-Perms', () => {
    const tPerm = "R U R' U' R' F R2 U' R' U' R U R' F' "
    expect(applyScramble(tPerm)).not.toEqual(SOLVED_CUBE_STATE)
    expect(applyScramble(tPerm.repeat(2))).toEqual(SOLVED_CUBE_STATE)
  })

  it('does not mutate its input', () => {
    const before = structuredClone(labelledCube)
    applyMove(labelledCube, 'R' satisfies Move)
    expect(labelledCube).toEqual(before)
  })

  it('rejects invalid moves', () => {
    expect(() => parseScrambleMoves('R X')).toThrow('Invalid cube move')
    expect(() => parseScrambleMoves("R2'")).toThrow('Invalid cube move')
  })
})
