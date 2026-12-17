/** A cube face, named by its position with white up and green in front. */
export type Face = 'U' | 'D' | 'F' | 'B' | 'L' | 'R'
/** A sticker color. 'B' is blue and 'R' is red, not the faces with the same letter. */
export type Color = 'W' | 'Y' | 'G' | 'B' | 'O' | 'R'
export type MoveModifier = '' | "'" | '2'
/** One face turn in WCA notation, such as R, U' or F2. */
export type Move = `${Face}${MoveModifier}`

/** Every sticker on the cube. Each face has 9, indexed 0..8 row by row, looking straight at the face. */
export type CubeState = Record<
  Face,
  [Color, Color, Color, Color, Color, Color, Color, Color, Color]
>

export type Penalty = 'NONE' | '+2' | 'DNF'
/** Extensible later to '2x2x2' | '4x4x4'. */
export type PuzzleType = '3x3x3'
export type TimerStatus =
  | 'IDLE'
  | 'INSPECTION'
  | 'HOLDING'
  | 'READY'
  | 'RUNNING'
  | 'STOPPED'

/** One timed solve. Timestamps are ISO 8601. */
export interface Solve {
  /** crypto.randomUUID() */
  id: string
  sessionId: string
  puzzleType: PuzzleType
  /** Raw elapsed milliseconds, excluding the +2 penalty. */
  timeMs: number
  penalty: Penalty
  scramble: string
  comment?: string
  createdAt: string
  updatedAt: string
  /** Soft delete marker, kept so a future cloud sync can propagate deletions. */
  deletedAt: string | null
  /** Always null while data lives only in localStorage. */
  syncedAt: string | null
}

/** A named group of solves. Timestamps are ISO 8601. */
export interface Session {
  /** crypto.randomUUID() */
  id: string
  name: string
  puzzleType: PuzzleType
  createdAt: string
  updatedAt: string
  deletedAt: string | null
}

/** The versioned document stored in localStorage, and the JSON export format. */
export interface LocalStorageEnvelope {
  schemaVersion: 1
  sessions: Session[]
  solves: Solve[]
}

export type SolvePatch = Partial<
  Pick<Solve, 'penalty' | 'comment' | 'deletedAt'>
>

/** Persistence boundary for sessions and solves. Async so a cloud backend can replace localStorage. */
export interface CubeRepository {
  /** Returns sessions that are not deleted, oldest first. */
  getSessions(): Promise<Session[]>
  /** Creates the session, or replaces the one with the same id. */
  saveSession(session: Session): Promise<void>
  softDeleteSession(id: string): Promise<void>
  /** Returns the session's solves that are not deleted, oldest first. */
  getSolves(sessionId: string): Promise<Solve[]>
  addSolve(solve: Solve): Promise<void>
  updateSolve(id: string, patch: SolvePatch): Promise<void>
  softDeleteSolve(id: string): Promise<void>
  restoreSolve(id: string): Promise<void>
  /** Serializes everything, soft-deleted records included. */
  exportAll(): Promise<string>
  /** Validates and merges an export. For a record in both, the later updatedAt wins. */
  importAll(json: string): Promise<void>
}
