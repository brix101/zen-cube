import { describe, expect, it } from 'vitest'
import {
  HOME_STICKER_LAYOUT,
  applyAlgorithm,
  invertAlgorithm,
  layoutSolvedBy,
  parseAlgorithm,
  type StickerId,
  type StickerLayout,
} from '@/lib/algorithmEngine'
import { BEGINNER_STEPS, beginnerCaseStart } from '@/lib/beginnerSteps'
import { isTopLayerSticker } from '@/lib/cubeDiagramColors'
import { F2L_CASES, OLL_CASES, PLL_CASES } from '@/lib/solvingAlgorithms'
import { describeAlgorithmMove } from '@/lib/turnDirections'

const misplacedStickers = (layout: StickerLayout) =>
  Object.entries(layout).flatMap(([face, stickers]) =>
    stickers.filter((sticker, index) => sticker !== `${face}${index}`),
  )
const FRONT_RIGHT_PAIR: StickerId[] = ['D2', 'F8', 'R6', 'F5', 'R3']
const isYellow = (sticker: StickerId) => sticker[0] === 'U'
const yellowEdges = (layout: StickerLayout) => [1, 3, 5, 7].filter((i) => isYellow(layout.U[i])).join()
const yellowCorners = (layout: StickerLayout) => [0, 2, 6, 8].filter((i) => isYellow(layout.U[i]))
const turnedAround = (layout: StickerLayout) =>
  ["U U'", 'U', 'U2', "U'"].map((turn) => applyAlgorithm(layout, turn))
const stepAlgorithm = (id: string, index = 0) =>
  BEGINNER_STEPS.find((step) => step.id === id)!.cases[index].algorithm

describe('solving cases', () => {
  it('F2L: 41 distinct cases that only touch the front right pair and the top layer', () => {
    const positions = F2L_CASES.map(({ name, algorithm }) => {
      const layout = layoutSolvedBy(algorithm)
      for (const sticker of misplacedStickers(layout))
        expect(isTopLayerSticker(sticker) || FRONT_RIGHT_PAIR.includes(sticker), `${name} ${sticker}`).toBe(true)
      return Object.entries(layout)
        .flatMap(([face, stickers]) =>
          stickers.map((sticker, i) => (FRONT_RIGHT_PAIR.includes(sticker) ? `${sticker}@${face}${i}` : '')),
        )
        .filter(Boolean)
        .join()
    })
    expect(new Set(positions).size).toBe(41)
  })

  it('OLL: 57 distinct cases that keep the first two layers', () => {
    const patterns = OLL_CASES.map(({ algorithm }) => {
      const layout = layoutSolvedBy(algorithm)
      expect(misplacedStickers(layout).every(isTopLayerSticker)).toBe(true)
      const pattern = (l: StickerLayout) =>
        [l.U, l.F.slice(0, 3), l.R.slice(0, 3), l.B.slice(0, 3), l.L.slice(0, 3)]
          .flat().map((s) => (isYellow(s) ? 1 : 0)).join('')
      return turnedAround(layout).map(pattern).sort()[0]
    })
    expect(new Set(patterns).size).toBe(57)
  })

  it('PLL: 21 distinct cases that only move top pieces and keep the top yellow', () => {
    const positions = PLL_CASES.map(({ algorithm }) => {
      const layout = layoutSolvedBy(algorithm)
      expect(misplacedStickers(layout).every(isTopLayerSticker)).toBe(true)
      expect(layout.U.every(isYellow)).toBe(true)
      return ["U U'", 'y', 'y2', "y'"]
        .flatMap((spin) =>
          ["U U'", 'U', 'U2', "U'"].map((turn) => {
            const held = applyAlgorithm(HOME_STICKER_LAYOUT, invertAlgorithm(spin))
            const back = applyAlgorithm(held, invertAlgorithm(algorithm))
            const full = applyAlgorithm(applyAlgorithm(back, spin), turn)
            // Center colors name the sides, so a held cube compares by face rather than by sticker.
            const name = Object.fromEntries(Object.entries(full).map(([face, s]) => [s[4][0], face]))
            return (['F', 'R', 'B', 'L'] as const).map((f) => full[f].slice(0, 3).map((s) => name[s[0]]).join('')).join()
          }),
        )
        .sort()[0]
    })
    expect(new Set(positions).size).toBe(21)
  })

  it('every move can be drawn', () => {
    for (const { algorithm } of [...F2L_CASES, ...OLL_CASES, ...PLL_CASES])
      for (const move of parseAlgorithm(algorithm)) expect(describeAlgorithmMove(move).words).not.toMatch(/undefined/)
  })
})

describe('beginner steps', () => {
  it('daisy: each case ends with white on top', () => {
    for (const daisyCase of BEGINNER_STEPS[0].cases) {
      const spot = { F: 7, R: 5, L: 3 }[daisyCase.goalSetup![0] as 'F' | 'R' | 'L']
      const end = applyAlgorithm(beginnerCaseStart(daisyCase), daisyCase.algorithm)
      expect(end.U[spot][0]).toBe('D')
    }
  })

  it('daisy: the white sticker starts where the title says', () => {
    const starts = BEGINNER_STEPS[0].cases.map(beginnerCaseStart)
    expect([starts[0].R[3], starts[1].F[5], starts[2].D[1], starts[3].F[7], starts[4].R[1]]).toEqual(
      ['D1', 'D5', 'D1', 'D3', 'D1'],
    )
  })

  it('white corners: white starts where the title says and nothing else in the layer moves', () => {
    const starts = BEGINNER_STEPS[2].cases.map(beginnerCaseStart)
    expect([starts[0].R[6], starts[1].F[8], starts[2].D[2]]).toEqual(['U8', 'U8', 'U8'])
    for (const start of starts)
      expect(misplacedStickers(start).filter(isTopLayerSticker).sort()).toEqual(['F2', 'R0', 'U8'])
  })

  it('middle layer: the edge starts above the front center and the white layer stays', () => {
    const [right, left] = BEGINNER_STEPS[3].cases.map(beginnerCaseStart)
    expect([right.F[1], right.U[7], left.F[1], left.U[7]]).toEqual(['F5', 'R3', 'F3', 'L5'])
    for (const start of [right, left])
      expect(misplacedStickers(start).some((s) => s[0] === 'D' || Number(s[1]) > 5 && s[0] !== 'U')).toBe(false)
  })

  it('yellow cross: following the holds always ends in a cross within three rounds', () => {
    for (const { algorithm } of OLL_CASES) {
      let layout = layoutSolvedBy(algorithm)
      let rounds = 0
      while (yellowEdges(layout) !== '1,3,5,7') {
        layout = turnedAround(layout).find((l) => ['', '1,3', '3,5'].includes(yellowEdges(l)))!
        layout = applyAlgorithm(layout, stepAlgorithm('yellow-cross'))
        expect(++rounds).toBeLessThanOrEqual(3)
      }
    }
  })

  it('yellow top: following the holds always ends with a yellow top', () => {
    for (const { algorithm } of OLL_CASES.filter(({ name }) => Number(name) >= 21 && Number(name) <= 27)) {
      // Each round follows every hold that fits the instructions, so no choice leads to a dead end.
      let open = [layoutSolvedBy(algorithm)]
      let rounds = 0
      while (open.length) {
        expect(++rounds).toBeLessThanOrEqual(4)
        open = open.flatMap(turnedAround).filter((l) => {
          const corners = yellowCorners(l)
          if (corners.length === 0) return isYellow(l.L[2])
          return corners.length === 1 ? corners[0] === 6 : isYellow(l.F[0])
        }).map((l) => applyAlgorithm(l, stepAlgorithm('yellow-top')))
          .filter((l) => yellowCorners(l).length < 4)
      }
    }
  })

  it('last corners and edges: following the instructions solves every PLL case', () => {
    const spins = ["U U'", 'y', 'y2', "y'"]
    const matches = (l: StickerLayout, side: 'F' | 'R' | 'B' | 'L', i: number) => l[side][i][0] === l[side][4][0]
    const cornersAt = (l: StickerLayout) => ({
      backLeft: matches(l, 'B', 2) && matches(l, 'L', 0),
      backRight: matches(l, 'B', 0) && matches(l, 'R', 2),
      frontLeft: matches(l, 'F', 0) && matches(l, 'L', 2),
      frontRight: matches(l, 'F', 2) && matches(l, 'R', 0),
    })
    const count = (l: StickerLayout) => Object.values(cornersAt(l)).filter(Boolean).length
    for (const { algorithm, name } of PLL_CASES) {
      let layout = layoutSolvedBy(algorithm)
      let rounds = 0
      for (;;) {
        layout = turnedAround(layout).toSorted((a, b) => count(b) - count(a))[0]
        if (count(layout) === 4) break
        expect(count(layout), name).toBe(2)
        layout = spins.map((s) => applyAlgorithm(layout, s)).find((l) => cornersAt(l).backLeft && cornersAt(l).backRight) ?? layout
        layout = applyAlgorithm(layout, stepAlgorithm('place-corners'))
        expect(++rounds, name).toBeLessThanOrEqual(2)
      }
      const isDone = (l: StickerLayout) => (['F', 'R', 'B', 'L'] as const).every((f) => matches(l, f, 1))
      let edgeRounds = 0
      while (!isDone(layout)) {
        layout = spins.map((s) => applyAlgorithm(layout, s)).find((l) => matches(l, 'B', 1)) ?? layout
        const color = layout.F[1][0]
        const belongsRight = color === layout.R[4][0]
        layout = applyAlgorithm(layout, stepAlgorithm('place-edges', belongsRight ? 1 : 0))
        expect(++edgeRounds, name).toBeLessThanOrEqual(2)
      }
    }
  })
})
