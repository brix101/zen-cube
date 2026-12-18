import { create } from 'zustand'
import { LocalStorageCubeRepository } from '@/lib/repository/localStorageRepo'
import type {
  CubeRepository,
  Session,
  Solve,
  TimerStatus,
} from '@/lib/repository/types'
import { parseScrambleMoves } from '@/lib/cubeEngine'
import { generateCubeScramble } from '@/lib/scrambler'
import { useSettingsStore } from './useSettingsStore'

interface CubeStore {
  /** Sessions that are not deleted, oldest first. */
  sessions: Session[]
  /** Null until loadSessions finishes. */
  activeSessionId: string | null
  /** The active session's solves that are not deleted, oldest first. */
  solves: Solve[]
  /** The scramble for the next solve. */
  scramble: string
  /** Discrete state only. The running clock never goes in this store. */
  timerStatus: TimerStatus

  setTimerStatus: (status: TimerStatus) => void
  regenerateScramble: () => void
  /** Puts back an earlier scramble, as the undo after New scramble. Only between solves. */
  restoreScramble: (scramble: string) => void

  /** Loads sessions and the last used one's solves. Creates a first session when there are none. */
  loadSessions: () => Promise<void>
  selectSession: (id: string) => Promise<void>
  createSession: (name: string) => Promise<void>
  renameSession: (id: string, name: string) => Promise<void>
  deleteSession: (id: string) => Promise<void>
  /** Brings back a deleted session with all its solves, and selects it. */
  restoreSession: (session: Session) => Promise<void>

  /** Records a solve of the current scramble, then generates the next one. */
  addSolve: (result: Pick<Solve, 'timeMs' | 'penalty'>) => Promise<void>
  updateSolve: (
    id: string,
    patch: Partial<Pick<Solve, 'penalty' | 'comment'>>,
  ) => Promise<void>
  deleteSolve: (id: string) => Promise<void>
  restoreSolve: (id: string) => Promise<void>

  exportSolveData: () => Promise<string>
  importSolveData: (json: string) => Promise<void>
}

/** Saves the scramble so a refresh shows the same one, and returns it. */
const rememberScramble = (scramble: string) => {
  useSettingsStore.getState().updateSettings({ currentScramble: scramble })
  return scramble
}

const isValidScramble = (scramble: string | null): scramble is string => {
  if (!scramble) return false
  try {
    return parseScrambleMoves(scramble).length > 0
  } catch {
    return false
  }
}

/** The scramble from before a refresh, or a new one if there is none or it is damaged. */
const startingScramble = () => {
  const saved = useSettingsStore.getState().currentScramble
  return rememberScramble(isValidScramble(saved) ? saved : generateCubeScramble())
}

const newSession = (name: string): Session => {
  const now = new Date().toISOString()
  return {
    id: crypto.randomUUID(),
    name,
    puzzleType: '3x3x3',
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  }
}

/** Creates the session and solve store on top of any repository, local or cloud. */
export function createCubeStore(repository: CubeRepository) {
  return create<CubeStore>()((set, get) => ({
    sessions: [],
    activeSessionId: null,
    solves: [],
    scramble: startingScramble(),
    timerStatus: 'IDLE',

    setTimerStatus: (timerStatus) => set({ timerStatus }),
    regenerateScramble: () =>
      set({ scramble: rememberScramble(generateCubeScramble()) }),
    restoreScramble: (scramble) => {
      const { timerStatus } = get()
      if (timerStatus !== 'IDLE' && timerStatus !== 'STOPPED') return
      if (isValidScramble(scramble)) set({ scramble: rememberScramble(scramble) })
    },

    loadSessions: async () => {
      let sessions = await repository.getSessions()
      if (sessions.length === 0) {
        const first = newSession('Session 1')
        await repository.saveSession(first)
        sessions = [first]
      }
      const preferredId =
        get().activeSessionId ?? useSettingsStore.getState().lastSessionId
      const active =
        sessions.find(({ id }) => id === preferredId) ?? sessions.at(-1)!
      set({ sessions })
      await get().selectSession(active.id)
    },

    selectSession: async (id) => {
      const solves = await repository.getSolves(id)
      set({ activeSessionId: id, solves })
      useSettingsStore.getState().updateSettings({ lastSessionId: id })
    },

    createSession: async (name) => {
      const session = newSession(name)
      await repository.saveSession(session)
      set((state) => ({ sessions: [...state.sessions, session] }))
      await get().selectSession(session.id)
    },

    renameSession: async (id, name) => {
      const current = get().sessions.find((session) => session.id === id)
      if (!current) throw new Error(`Session to rename not found: ${id}`)
      const renamed = { ...current, name, updatedAt: new Date().toISOString() }
      await repository.saveSession(renamed)
      set((state) => ({
        sessions: state.sessions.map((s) => (s.id === id ? renamed : s)),
      }))
    },

    deleteSession: async (id) => {
      await repository.softDeleteSession(id)
      await get().loadSessions()
    },

    restoreSession: async (session) => {
      await repository.saveSession({
        ...session,
        deletedAt: null,
        updatedAt: new Date().toISOString(),
      })
      set({ activeSessionId: session.id })
      await get().loadSessions()
    },

    addSolve: async ({ timeMs, penalty }) => {
      const { activeSessionId, scramble } = get()
      if (!activeSessionId) throw new Error('Cannot add a solve before sessions load')
      const now = new Date().toISOString()
      const solve: Solve = {
        id: crypto.randomUUID(),
        sessionId: activeSessionId,
        puzzleType: '3x3x3',
        timeMs,
        penalty,
        scramble,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
        syncedAt: null,
      }
      // Show it before saving, so the time stays on screen even if storage is full.
      set((state) => ({
        solves: [...state.solves, solve],
        scramble: rememberScramble(generateCubeScramble()),
      }))
      await repository.addSolve(solve)
    },

    updateSolve: async (id, patch) => {
      await repository.updateSolve(id, patch)
      set((state) => ({
        solves: state.solves.map((s) => (s.id === id ? { ...s, ...patch } : s)),
      }))
    },

    deleteSolve: async (id) => {
      await repository.softDeleteSolve(id)
      set((state) => ({ solves: state.solves.filter((s) => s.id !== id) }))
    },

    restoreSolve: async (id) => {
      await repository.restoreSolve(id)
      const { activeSessionId } = get()
      if (activeSessionId) await get().selectSession(activeSessionId)
    },

    exportSolveData: () => repository.exportAll(),

    importSolveData: async (json) => {
      await repository.importAll(json)
      await get().loadSessions()
      if (get().solves.length > 0) return
      // Restoring a backup in a new browser: show imported solves, not the empty starting session.
      for (const { id } of get().sessions.toReversed()) {
        if ((await repository.getSolves(id)).length > 0) {
          await get().selectSession(id)
          return
        }
      }
    },
  }))
}

export const useCubeStore = createCubeStore(new LocalStorageCubeRepository())
