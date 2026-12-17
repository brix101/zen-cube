import {
  CURRENT_SCHEMA_VERSION,
  parseSolveDataEnvelope,
} from './envelopeValidation'
import type {
  CubeRepository,
  LocalStorageEnvelope,
  Session,
  Solve,
  SolvePatch,
} from './types'

export const SOLVE_DATA_STORAGE_KEY = 'zen-cube:data'

type KeyValueStorage = Pick<Storage, 'getItem' | 'setItem'>

const byCreatedAt = (a: { createdAt: string }, b: { createdAt: string }) =>
  Date.parse(a.createdAt) - Date.parse(b.createdAt)

function mergeRecordsByLatestUpdate<T extends { id: string; updatedAt: string }>(
  existing: T[],
  incoming: T[],
): T[] {
  const merged = new Map(existing.map((record) => [record.id, record]))
  for (const record of incoming) {
    const current = merged.get(record.id)
    if (
      !current ||
      Date.parse(record.updatedAt) > Date.parse(current.updatedAt)
    ) {
      merged.set(record.id, record)
    }
  }
  return [...merged.values()]
}

/**
 * Stores sessions and solves in localStorage. Every write re-reads the envelope first and
 * finishes synchronously, so two open tabs do not overwrite each other's solves.
 */
export class LocalStorageCubeRepository implements CubeRepository {
  private readonly getStorage: () => KeyValueStorage

  constructor(getStorage: () => KeyValueStorage = () => window.localStorage) {
    this.getStorage = getStorage
  }

  async getSessions() {
    return this.readEnvelope()
      .sessions.filter((session) => session.deletedAt === null)
      .sort(byCreatedAt)
  }

  async saveSession(session: Session) {
    const envelope = this.readEnvelope()
    const index = envelope.sessions.findIndex(({ id }) => id === session.id)
    if (index === -1) envelope.sessions.push(session)
    else envelope.sessions[index] = session
    this.writeEnvelope(envelope)
  }

  async softDeleteSession(id: string) {
    const envelope = this.readEnvelope()
    const session = envelope.sessions.find((candidate) => candidate.id === id)
    if (!session) throw new Error(`Session not found in localStorage: ${id}`)
    const now = new Date().toISOString()
    session.deletedAt = now
    session.updatedAt = now
    this.writeEnvelope(envelope)
  }

  async getSolves(sessionId: string) {
    return this.readEnvelope()
      .solves.filter(
        (solve) => solve.sessionId === sessionId && solve.deletedAt === null,
      )
      .sort(byCreatedAt)
  }

  async addSolve(solve: Solve) {
    const envelope = this.readEnvelope()
    envelope.solves.push(solve)
    this.writeEnvelope(envelope)
  }

  async updateSolve(id: string, patch: SolvePatch) {
    const envelope = this.readEnvelope()
    const solve = envelope.solves.find((candidate) => candidate.id === id)
    if (!solve) throw new Error(`Solve not found in localStorage: ${id}`)
    Object.assign(solve, patch, { updatedAt: new Date().toISOString() })
    this.writeEnvelope(envelope)
  }

  async softDeleteSolve(id: string) {
    await this.updateSolve(id, { deletedAt: new Date().toISOString() })
  }

  async restoreSolve(id: string) {
    await this.updateSolve(id, { deletedAt: null })
  }

  async exportAll() {
    return JSON.stringify(this.readEnvelope(), null, 2)
  }

  async importAll(json: string) {
    const incoming = parseSolveDataEnvelope(json)
    const existing = this.readEnvelope()
    const sessions = mergeRecordsByLatestUpdate(
      existing.sessions,
      incoming.sessions,
    )
    const sessionIds = new Set(sessions.map(({ id }) => id))
    if (incoming.solves.some((solve) => !sessionIds.has(solve.sessionId))) {
      throw new Error('Solve data contains a solve whose session is missing')
    }
    this.writeEnvelope({
      schemaVersion: CURRENT_SCHEMA_VERSION,
      sessions,
      solves: mergeRecordsByLatestUpdate(existing.solves, incoming.solves),
    })
  }

  // Throws on unreadable data rather than starting empty: the next write would destroy it.
  private readEnvelope(): LocalStorageEnvelope {
    const json = this.getStorage().getItem(SOLVE_DATA_STORAGE_KEY)
    if (json === null) {
      return { schemaVersion: CURRENT_SCHEMA_VERSION, sessions: [], solves: [] }
    }
    return parseSolveDataEnvelope(json)
  }

  private writeEnvelope(envelope: LocalStorageEnvelope) {
    this.getStorage().setItem(SOLVE_DATA_STORAGE_KEY, JSON.stringify(envelope))
  }
}
