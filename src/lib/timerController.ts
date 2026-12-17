import type { Penalty, TimerStatus } from './repository/types'
import { inspectionPenalty } from './wcaStats'

interface TimerControllerOptions {
  getSettings: () => { holdDelayMs: number; isInspectionEnabled: boolean }
  onStatusChange: (status: TimerStatus) => void
  /** Called before the status becomes STOPPED. timeMs is raw, without the penalty. */
  onSolveFinished: (result: { timeMs: number; penalty: Penalty }) => void
}

/**
 * The hold-to-start timer state machine, independent of keyboard, touch and React.
 * press() and release() stand for either Spacebar or a finger.
 */
export class TimerController {
  private readonly options: TimerControllerOptions
  private status: TimerStatus = 'IDLE'
  private solveStartedAt = 0
  private inspectionStartedAt: number | null = null
  private penalty: Penalty = 'NONE'
  private holdTimeout: ReturnType<typeof setTimeout> | undefined
  /** Set when a press stops the timer, so the same press cannot arm the next solve. */
  private mustReleaseFirst = false
  private releaseStartsInspection = false

  constructor(options: TimerControllerOptions) {
    this.options = options
  }

  /** Milliseconds since the running solve started. */
  elapsedMs() {
    return performance.now() - this.solveStartedAt
  }

  /** Milliseconds since inspection started, or null when not inspecting. */
  inspectedMs() {
    return this.inspectionStartedAt === null
      ? null
      : performance.now() - this.inspectionStartedAt
  }

  press() {
    if (this.status === 'RUNNING') {
      this.stopSolve()
      return
    }
    if (this.mustReleaseFirst) return
    const { holdDelayMs, isInspectionEnabled } = this.options.getSettings()
    if (this.status === 'IDLE' || this.status === 'STOPPED') {
      if (isInspectionEnabled) {
        this.releaseStartsInspection = true
        return
      }
    } else if (this.status !== 'INSPECTION') {
      return
    }
    this.setStatus('HOLDING')
    this.holdTimeout = setTimeout(() => this.setStatus('READY'), holdDelayMs)
  }

  release() {
    if (this.mustReleaseFirst) {
      this.mustReleaseFirst = false
    } else if (this.releaseStartsInspection) {
      this.releaseStartsInspection = false
      this.inspectionStartedAt = performance.now()
      this.setStatus('INSPECTION')
    } else if (this.status === 'READY') {
      this.startSolve()
    } else {
      this.cancelHold()
    }
  }

  /** Drops a hold without starting, such as when the window loses focus. A running solve continues. */
  cancelHold() {
    clearTimeout(this.holdTimeout)
    this.mustReleaseFirst = false
    this.releaseStartsInspection = false
    if (this.status === 'HOLDING' || this.status === 'READY') {
      this.setStatus(this.inspectionStartedAt === null ? 'IDLE' : 'INSPECTION')
    }
  }

  /** Leaves inspection without recording a solve. */
  abandonInspection() {
    if (this.inspectionStartedAt === null) return
    this.inspectionStartedAt = null
    this.cancelHold()
    this.setStatus('IDLE')
  }

  /** Returns to idle and discards anything in progress. */
  reset() {
    this.inspectionStartedAt = null
    this.cancelHold()
    this.setStatus('IDLE')
  }

  private startSolve() {
    const inspectedMs = this.inspectedMs()
    this.penalty = inspectedMs === null ? 'NONE' : inspectionPenalty(inspectedMs)
    this.inspectionStartedAt = null
    this.solveStartedAt = performance.now()
    this.setStatus('RUNNING')
  }

  private stopSolve() {
    const timeMs = Math.floor(this.elapsedMs())
    this.mustReleaseFirst = true
    this.options.onSolveFinished({ timeMs, penalty: this.penalty })
    this.setStatus('STOPPED')
  }

  private setStatus(status: TimerStatus) {
    if (status === this.status) return
    this.status = status
    this.options.onStatusChange(status)
  }
}
