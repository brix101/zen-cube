import type { LocalStorageEnvelope, Session, Solve } from './types'

export const CURRENT_SCHEMA_VERSION = 1

type UnknownRecord = Record<string, unknown>

const isRecord = (value: unknown): value is UnknownRecord =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
const isText = (value: unknown): value is string =>
  typeof value === 'string' && value.length > 0
const isIsoDate = (value: unknown): value is string =>
  typeof value === 'string' && !Number.isNaN(Date.parse(value))
const isIsoDateOrNull = (value: unknown) => value === null || isIsoDate(value)

function isSession(value: unknown): value is Session {
  return (
    isRecord(value) &&
    isText(value.id) &&
    isText(value.name) &&
    value.puzzleType === '3x3x3' &&
    isIsoDate(value.createdAt) &&
    isIsoDate(value.updatedAt) &&
    isIsoDateOrNull(value.deletedAt)
  )
}

function isSolve(value: unknown): value is Solve {
  return (
    isRecord(value) &&
    isText(value.id) &&
    isText(value.sessionId) &&
    value.puzzleType === '3x3x3' &&
    typeof value.timeMs === 'number' &&
    Number.isFinite(value.timeMs) &&
    value.timeMs >= 0 &&
    (value.penalty === 'NONE' ||
      value.penalty === '+2' ||
      value.penalty === 'DNF') &&
    typeof value.scramble === 'string' &&
    (value.comment === undefined || typeof value.comment === 'string') &&
    isIsoDate(value.createdAt) &&
    isIsoDate(value.updatedAt) &&
    isIsoDateOrNull(value.deletedAt) &&
    isIsoDateOrNull(value.syncedAt)
  )
}

/** Parses saved or imported solve data. Throws a readable error if any part is invalid. */
export function parseSolveDataEnvelope(json: string): LocalStorageEnvelope {
  let data: unknown
  try {
    data = JSON.parse(json)
  } catch {
    throw new Error('Solve data is not valid JSON')
  }
  if (!isRecord(data)) throw new Error('Solve data is not a Zen Cube export')
  if (data.schemaVersion !== CURRENT_SCHEMA_VERSION) {
    throw new Error(
      `Solve data has unsupported schemaVersion ${String(data.schemaVersion)}, expected ${CURRENT_SCHEMA_VERSION}`,
    )
  }
  const { sessions, solves } = data
  if (!Array.isArray(sessions) || !sessions.every(isSession)) {
    throw new Error('Solve data contains an invalid session')
  }
  if (!Array.isArray(solves) || !solves.every(isSolve)) {
    throw new Error('Solve data contains an invalid solve')
  }
  return { schemaVersion: CURRENT_SCHEMA_VERSION, sessions, solves }
}
