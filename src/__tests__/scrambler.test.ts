import { expect, it } from 'vitest'
import { parseScrambleMoves } from '@/lib/cubeEngine'
import { generateCubeScramble } from '@/lib/scrambler'

const AXIS: Record<string, string> = { U: 'Y', D: 'Y', L: 'X', R: 'X', F: 'Z', B: 'Z' }

it('generates 20 valid, non-redundant moves across 1,000 scrambles', () => {
  for (let run = 0; run < 1000; run++) {
    const faces = parseScrambleMoves(generateCubeScramble()).map((m) => m[0])
    expect(faces).toHaveLength(20)
    faces.forEach((face, i) => {
      if (i >= 1) expect(face).not.toBe(faces[i - 1])
      if (i >= 2 && AXIS[faces[i - 1]] === AXIS[faces[i - 2]]) {
        expect(face).not.toBe(faces[i - 2])
      }
    })
  }
})
