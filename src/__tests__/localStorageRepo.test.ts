import { beforeEach, describe, expect, it } from 'vitest'
import {
  LocalStorageCubeRepository,
  SOLVE_DATA_STORAGE_KEY,
} from '@/lib/repository/localStorageRepo'
import type { Session, Solve } from '@/lib/repository/types'

const DATE = '2026-01-01T00:00:00.000Z'
const session: Session = {
  id: 's1', name: 'Main', puzzleType: '3x3x3', createdAt: DATE, updatedAt: DATE, deletedAt: null,
}
const solve: Solve = {
  id: 'a', sessionId: 's1', puzzleType: '3x3x3', timeMs: 12_000, penalty: 'NONE', scramble: 'R U',
  createdAt: DATE, updatedAt: DATE, deletedAt: null, syncedAt: null,
}

let data: Map<string, string>
let repository: LocalStorageCubeRepository
const makeRepository = (store: Map<string, string>) =>
  new LocalStorageCubeRepository(() => ({
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => void store.set(key, value),
  }))

beforeEach(async () => {
  data = new Map()
  repository = makeRepository(data)
  await repository.saveSession(session)
  await repository.addSolve(solve)
})

describe('localStorage repository', () => {
  it('stores a versioned envelope', () => {
    expect(JSON.parse(data.get(SOLVE_DATA_STORAGE_KEY)!).schemaVersion).toBe(1)
  })

  it('soft deletes and restores a solve', async () => {
    await repository.softDeleteSolve('a')
    expect(await repository.getSolves('s1')).toEqual([])
    expect(JSON.parse(await repository.exportAll()).solves).toHaveLength(1)
    await repository.restoreSolve('a')
    expect(await repository.getSolves('s1')).toHaveLength(1)
  })

  it('round-trips an export into an empty browser', async () => {
    const other = makeRepository(new Map())
    await other.importAll(await repository.exportAll())
    expect(await other.getSolves('s1')).toEqual([solve])
  })

  it('keeps the most recently updated copy when importing', async () => {
    const oldExport = await repository.exportAll()
    await repository.updateSolve('a', { penalty: '+2' })
    await repository.importAll(oldExport)
    expect((await repository.getSolves('s1'))[0].penalty).toBe('+2')
  })

  it.each([
    ['not json', 'not valid JSON'],
    ['{"schemaVersion":2,"sessions":[],"solves":[]}', 'unsupported schemaVersion'],
    ['{"schemaVersion":1,"sessions":[],"solves":[{"id":"x"}]}', 'invalid solve'],
    [JSON.stringify({ schemaVersion: 1, sessions: [], solves: [{ ...solve, sessionId: 'gone' }] }), 'session is missing'],
  ])('rejects bad import %#  without touching saved data', async (json, message) => {
    const before = data.get(SOLVE_DATA_STORAGE_KEY)
    await expect(repository.importAll(json)).rejects.toThrow(message)
    expect(data.get(SOLVE_DATA_STORAGE_KEY)).toBe(before)
  })

  it('never overwrites saved data it cannot read', async () => {
    data.set(SOLVE_DATA_STORAGE_KEY, '{broken')
    await expect(repository.addSolve(solve)).rejects.toThrow()
    expect(data.get(SOLVE_DATA_STORAGE_KEY)).toBe('{broken')
  })
})
