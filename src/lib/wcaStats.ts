import type { Penalty, Solve } from './repository/types'

/** Milliseconds, 'DNF', or null when there are not enough solves. */
export type AverageResult = number | 'DNF' | null

type TimedSolve = Pick<Solve, 'timeMs' | 'penalty'>
type StoredSolve = TimedSolve & Pick<Solve, 'deletedAt'>

const PLUS_TWO_PENALTY_MS = 2000

const meanOf = (values: number[]) =>
  values.reduce((sum, value) => sum + value, 0) / values.length

/** Solve time in milliseconds with its penalty applied. A DNF is Infinity. */
export function effectiveSolveTimeMs({ timeMs, penalty }: TimedSolve): number {
  if (penalty === 'DNF') return Infinity
  return penalty === '+2' ? timeMs + PLUS_TWO_PENALTY_MS : timeMs
}

/**
 * WCA trimmed average (Ao5, Ao12, Ao100) of the most recent `count` solves.
 * Solves must be ordered oldest first.
 */
export function trimmedAverageOfLast(
  solves: readonly StoredSolve[],
  count: number,
): AverageResult {
  const recent = solves.filter((solve) => solve.deletedAt === null).slice(-count)
  if (recent.length < count) return null
  const trim = Math.ceil(count * 0.05)
  const dnfCount = recent.filter((solve) => solve.penalty === 'DNF').length
  if (dnfCount > trim) return 'DNF'
  // Infinity - Infinity is NaN, so compare instead of subtracting.
  const times = recent
    .map(effectiveSolveTimeMs)
    .sort((a, b) => (a === b ? 0 : a < b ? -1 : 1))
  return meanOf(times.slice(trim, count - trim))
}

/** Personal best: the fastest solve in milliseconds. 'DNF' if every solve is a DNF. */
export function personalBestMs(solves: readonly StoredSolve[]): AverageResult {
  const times = solves
    .filter((solve) => solve.deletedAt === null)
    .map(effectiveSolveTimeMs)
  if (times.length === 0) return null
  const best = times.reduce((a, b) => Math.min(a, b))
  return best === Infinity ? 'DNF' : best
}

/** Session mean in milliseconds over all solves that are not DNF. */
export function sessionMeanMs(solves: readonly StoredSolve[]): AverageResult {
  const active = solves.filter((solve) => solve.deletedAt === null)
  if (active.length === 0) return null
  const finished = active.map(effectiveSolveTimeMs).filter(Number.isFinite)
  return finished.length === 0 ? 'DNF' : meanOf(finished)
}

/** Formats milliseconds as 12.45 or 1:04.22. Rounds down to the centisecond, as WCA times do. */
export function formatSolveTime(timeMs: number): string {
  if (!Number.isFinite(timeMs)) return 'DNF'
  const totalCentiseconds = Math.floor(timeMs / 10)
  const minutes = Math.floor(totalCentiseconds / 6000)
  const centiseconds = String(totalCentiseconds % 100).padStart(2, '0')
  const seconds = Math.floor((totalCentiseconds % 6000) / 100)
  return minutes > 0
    ? `${minutes}:${String(seconds).padStart(2, '0')}.${centiseconds}`
    : `${seconds}.${centiseconds}`
}

/** Formats an average, rounded to the nearest centisecond as WCA averages are. Missing is "–". */
export function formatAverageResult(result: AverageResult): string {
  if (result === null) return '–'
  if (result === 'DNF') return 'DNF'
  return formatSolveTime(Math.round(result / 10) * 10)
}

/** Formats a solve for display: 12.45, 14.45+ with a +2 penalty, or DNF. */
export function formatSolveWithPenalty(solve: TimedSolve): string {
  const time = formatSolveTime(effectiveSolveTimeMs(solve))
  return solve.penalty === '+2' ? `${time}+` : time
}

/** Penalty for starting a solve this many milliseconds into the 15 second inspection. */
export function inspectionPenalty(inspectedMs: number): Penalty {
  if (inspectedMs > 17_000) return 'DNF'
  return inspectedMs > 15_000 ? '+2' : 'NONE'
}
