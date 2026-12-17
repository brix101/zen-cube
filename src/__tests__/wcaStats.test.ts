import { describe, expect, it } from 'vitest'
import type { Penalty } from '@/lib/repository/types'
import {
  effectiveSolveTimeMs,
  formatAverageResult,
  formatSolveTime,
  formatSolveWithPenalty,
  inspectionPenalty,
  personalBestMs,
  sessionMeanMs,
  trimmedAverageOfLast,
} from '@/lib/wcaStats'

const solve = (timeMs: number, penalty: Penalty = 'NONE', deletedAt: string | null = null) => ({
  timeMs,
  penalty,
  deletedAt,
})
const times = (...values: number[]) => values.map((value) => solve(value))

describe('trimmed averages', () => {
  it('drops the best and worst of 5', () => {
    expect(trimmedAverageOfLast(times(10_000, 11_000, 12_000, 13_000, 50_000), 5)).toBe(12_000)
  })

  it('adds 2 seconds for +2', () => {
    const solves = [...times(10_000, 11_000, 12_000, 20_000), solve(11_000, '+2')]
    expect(effectiveSolveTimeMs(solves[4])).toBe(13_000)
    expect(trimmedAverageOfLast(solves, 5)).toBe(12_000)
  })

  it.each([5, 12])('drops one DNF in Ao%i, and two make it DNF', (count) => {
    const base = times(...Array<number>(count - 1).fill(10_000))
    expect(trimmedAverageOfLast([...base, solve(1, 'DNF')], count)).toBe(10_000)
    expect(
      trimmedAverageOfLast([...base.slice(1), solve(1, 'DNF'), solve(1, 'DNF')], count),
    ).toBe('DNF')
  })

  it('trims 5 from each end of Ao100', () => {
    const solves = times(...Array.from({ length: 100 }, (_, i) => (i + 1) * 100))
    solves[99] = solve(1_000_000)
    expect(trimmedAverageOfLast(solves, 100)).toBe(5050)
    const withDnfs = (n: number) => [
      ...times(...Array<number>(100 - n).fill(10_000)),
      ...Array.from({ length: n }, () => solve(1, 'DNF')),
    ]
    expect(trimmedAverageOfLast(withDnfs(5), 100)).toBe(10_000)
    expect(trimmedAverageOfLast(withDnfs(6), 100)).toBe('DNF')
  })

  it('needs enough solves that are not deleted, and uses the most recent', () => {
    const four = times(1000, 1000, 1000, 1000)
    expect(trimmedAverageOfLast(four, 5)).toBeNull()
    expect(trimmedAverageOfLast([...four, solve(1000, 'NONE', '2026-01-01')], 5)).toBeNull()
    expect(trimmedAverageOfLast(times(1, 9000, 9000, 9000, 9000, 9000), 5)).toBe(9000)
  })
})

describe('single and mean', () => {
  it('ignores DNF and deleted solves', () => {
    const solves = [solve(9000, '+2'), solve(10_000), solve(1, 'DNF'), solve(1, 'NONE', '2026-01-01')]
    expect(personalBestMs(solves)).toBe(10_000)
    expect(sessionMeanMs(solves)).toBe(10_500)
    expect(personalBestMs([solve(1, 'DNF')])).toBe('DNF')
    expect(sessionMeanMs([])).toBeNull()
  })
})

describe('time formatting', () => {
  it.each([
    [0, '0.00'],
    [12_459, '12.45'],
    [59_999, '59.99'],
    [60_000, '1:00.00'],
    [64_220, '1:04.22'],
  ])('formats %i ms as %s', (ms, text) => expect(formatSolveTime(ms)).toBe(text))

  it('formats penalties and averages', () => {
    expect(formatSolveWithPenalty(solve(12_450, '+2'))).toBe('14.45+')
    expect(formatSolveWithPenalty(solve(12_450, 'DNF'))).toBe('DNF')
    expect(formatAverageResult(59_996)).toBe('1:00.00')
    expect(formatAverageResult(null)).toBe('–')
  })
})

it('applies inspection penalties after 15 and 17 seconds', () => {
  expect(inspectionPenalty(15_000)).toBe('NONE')
  expect(inspectionPenalty(15_001)).toBe('+2')
  expect(inspectionPenalty(17_000)).toBe('+2')
  expect(inspectionPenalty(17_001)).toBe('DNF')
})
