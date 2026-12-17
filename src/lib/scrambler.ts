import type { Face, Move, MoveModifier } from './repository/types'

export const SCRAMBLE_MOVE_COUNT = 20

const FACES: readonly Face[] = ['U', 'D', 'L', 'R', 'F', 'B']
const MODIFIERS: readonly MoveModifier[] = ['', "'", '2']
const FACE_AXIS: Record<Face, 'X' | 'Y' | 'Z'> = {
  U: 'Y',
  D: 'Y',
  L: 'X',
  R: 'X',
  F: 'Z',
  B: 'Z',
}

const pickRandom = <T>(items: readonly T[]): T =>
  items[Math.floor(Math.random() * items.length)]

/** Generates a random 20-move 3x3 scramble with no redundant turns such as R R' or R L R. */
export function generateCubeScramble(): string {
  const faces: Face[] = []
  while (faces.length < SCRAMBLE_MOVE_COUNT) {
    const previous = faces.at(-1)
    const beforePrevious = faces.at(-2)
    const previousTwoShareAxis =
      previous !== undefined &&
      beforePrevious !== undefined &&
      FACE_AXIS[previous] === FACE_AXIS[beforePrevious]
    faces.push(
      pickRandom(
        FACES.filter(
          (face) =>
            face !== previous &&
            !(previousTwoShareAxis && face === beforePrevious),
        ),
      ),
    )
  }
  return faces
    .map((face): Move => `${face}${pickRandom(MODIFIERS)}`)
    .join(' ')
}
