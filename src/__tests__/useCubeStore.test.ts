import { beforeEach, expect, it } from 'vitest'
import { LocalStorageCubeRepository } from '@/lib/repository/localStorageRepo'
import { createCubeStore } from '@/stores/useCubeStore'
import { useSettingsStore } from '@/stores/useSettingsStore'

const makeStore = () => {
  const data = new Map<string, string>()
  return createCubeStore(
    new LocalStorageCubeRepository(() => ({
      getItem: (key) => data.get(key) ?? null,
      setItem: (key, value) => void data.set(key, value),
    })),
  )
}

let store: ReturnType<typeof makeStore>
beforeEach(async () => {
  store = makeStore()
  await store.getState().loadSessions()
})

it('creates a first session and records solves with their own scramble', async () => {
  const { scramble } = store.getState()
  await store.getState().addSolve({ timeMs: 1000, penalty: 'NONE' })
  const { solves, sessions, scramble: next } = store.getState()
  expect(sessions).toHaveLength(1)
  expect(solves[0]).toMatchObject({ scramble, syncedAt: null, deletedAt: null })
  expect(next).not.toBe(scramble)
})

it('deletes and restores a solve in its original position', async () => {
  for (const timeMs of [1000, 2000]) {
    await store.getState().addSolve({ timeMs, penalty: 'NONE' })
  }
  const { id } = store.getState().solves[0]
  await store.getState().deleteSolve(id)
  expect(store.getState().solves.map((s) => s.timeMs)).toEqual([2000])
  await store.getState().restoreSolve(id)
  expect(store.getState().solves.map((s) => s.timeMs)).toEqual([1000, 2000])
})

it('keeps solves per session, and restores a deleted session with its solves', async () => {
  await store.getState().addSolve({ timeMs: 1000, penalty: 'NONE' })
  const first = store.getState().sessions[0]
  await store.getState().createSession('OH')
  expect(store.getState().solves).toEqual([])
  await store.getState().deleteSession(first.id)
  expect(store.getState().sessions.map((s) => s.name)).toEqual(['OH'])
  await store.getState().restoreSession(first)
  expect(store.getState().activeSessionId).toBe(first.id)
  expect(store.getState().solves).toHaveLength(1)
})

it('shows imported solves instead of an empty starting session', async () => {
  await store.getState().addSolve({ timeMs: 1000, penalty: 'NONE' })
  const backup = await store.getState().exportSolveData()
  const newBrowser = makeStore()
  await newBrowser.getState().loadSessions()
  await newBrowser.getState().importSolveData(backup)
  expect(newBrowser.getState().solves).toHaveLength(1)
})

it('replaces the last session when it is deleted', async () => {
  const { id } = store.getState().sessions[0]
  await store.getState().deleteSession(id)
  expect(store.getState().sessions).toHaveLength(1)
  expect(store.getState().activeSessionId).not.toBe(id)
})

it('keeps the scramble after a refresh until a solve or New scramble replaces it', async () => {
  const { scramble } = store.getState()
  expect(makeStore().getState().scramble).toBe(scramble)
  await store.getState().addSolve({ timeMs: 1000, penalty: 'NONE' })
  const afterSolve = store.getState().scramble
  expect(afterSolve).not.toBe(scramble)
  expect(makeStore().getState().scramble).toBe(afterSolve)
  await store.getState().deleteSolve(store.getState().solves[0].id)
  await store.getState().createSession('OH')
  expect(store.getState().scramble).toBe(afterSolve)
})

it('starts with a new scramble when the saved one is damaged', () => {
  useSettingsStore.getState().updateSettings({ currentScramble: 'R X2 nonsense' })
  const { scramble } = makeStore().getState()
  expect(scramble).not.toBe('R X2 nonsense')
  expect(useSettingsStore.getState().currentScramble).toBe(scramble)
})

it('undoes New scramble only between solves', () => {
  const { scramble } = store.getState()
  store.getState().regenerateScramble()
  store.getState().setTimerStatus('RUNNING')
  store.getState().restoreScramble(scramble)
  expect(store.getState().scramble).not.toBe(scramble)
  store.getState().setTimerStatus('STOPPED')
  store.getState().restoreScramble(scramble)
  expect(store.getState().scramble).toBe(scramble)
  expect(makeStore().getState().scramble).toBe(scramble)
})
