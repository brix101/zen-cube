import { useLayoutEffect, useRef, useState } from 'react'
import { cn } from 'cn'
import type { TimerStatus } from '@/lib/repository/types'
import { toastOnSaveError } from '@/lib/saveErrorToast'
import { TimerController } from '@/lib/timerController'
import {
  formatSolveTime,
  formatSolveWithPenalty,
  inspectionPenalty,
} from '@/lib/wcaStats'
import { useCubeStore } from '@/stores/useCubeStore'
import { useSettingsStore } from '@/stores/useSettingsStore'
import { useLeaveSolveWarning } from './useLeaveSolveWarning'
import { useTimerInput } from './useTimerInput'

const STATUS_COLOR_CLASS: Partial<Record<TimerStatus, string>> = {
  HOLDING: 'text-timer-holding',
  READY: 'text-timer-ready',
}

const createTimerController = () =>
  new TimerController({
    getSettings: useSettingsStore.getState,
    onStatusChange: useCubeStore.getState().setTimerStatus,
    onSolveFinished: (result) =>
      void toastOnSaveError(
        useCubeStore.getState().addSolve(result),
        'This solve was not saved',
      ),
  })

function inspectionText(inspectedMs: number) {
  const penalty = inspectionPenalty(inspectedMs)
  return penalty === 'NONE'
    ? String(Math.ceil((15_000 - inspectedMs) / 1000))
    : penalty
}

function timerHint(status: TimerStatus, isInspectionEnabled: boolean) {
  switch (status) {
    case 'RUNNING':
      return ''
    case 'HOLDING':
      return 'Keep holding'
    case 'READY':
      return 'Release to start'
    case 'INSPECTION':
      return 'Inspect, then hold to start'
    default:
      return isInspectionEnabled ? 'to inspect' : 'to start'
  }
}

/**
 * The big clock. Live digits are written straight to the DOM on each animation frame,
 * so a running timer never re-renders React.
 */
export function TimerDisplay({ className }: { className?: string }) {
  const digitsRef = useRef<HTMLDivElement>(null)
  const touchZoneRef = useRef<HTMLElement>(null)
  const [timer] = useState(createTimerController)
  const status = useCubeStore((state) => state.timerStatus)
  const previousSolve = useCubeStore((state) => state.solves.at(-1))
  const isInspectionEnabled = useSettingsStore(
    (state) => state.isInspectionEnabled,
  )
  useTimerInput(timer, touchZoneRef)
  useLeaveSolveWarning()

  useLayoutEffect(() => {
    const digits = digitsRef.current
    if (!digits) return
    let frame = 0
    const drawFrame = () => {
      const inspectedMs = timer.inspectedMs()
      digits.textContent =
        inspectedMs === null
          ? formatSolveTime(timer.elapsedMs())
          : inspectionText(inspectedMs)
      frame = requestAnimationFrame(drawFrame)
    }
    if (status === 'RUNNING' || timer.inspectedMs() !== null) {
      drawFrame()
    } else {
      // Between solves the clock waits at zero for the new scramble. The last result shows below it.
      digits.textContent = formatSolveTime(0)
    }
    return () => cancelAnimationFrame(frame)
  }, [status, timer])

  const isResting = status === 'IDLE' || status === 'STOPPED'

  return (
    <section
      ref={touchZoneRef}
      aria-label="Timer"
      onContextMenu={(event) => event.preventDefault()}
      className={cn(
        'flex touch-none flex-col items-center justify-center gap-3 select-none [-webkit-touch-callout:none]',
        className,
      )}
    >
      <div
        ref={digitsRef}
        role="timer"
        data-status={status}
        className={cn(
          'font-mono text-[clamp(4rem,19vw,7rem)] leading-none font-medium tracking-[-0.03em] tabular-nums lg:text-[clamp(6rem,11vw,11rem)]',
          STATUS_COLOR_CLASS[status],
        )}
      />
      <p className="h-5 text-sm text-muted-foreground">
        {isResting && (
          <>
            <span className="pointer-coarse:hidden">
              {isInspectionEnabled ? 'Press' : 'Hold'}{' '}
              <kbd className="rounded border bg-muted px-1.5 py-0.5 font-mono text-xs">
                space
              </kbd>{' '}
            </span>
            <span className="hidden pointer-coarse:inline">
              {isInspectionEnabled ? 'Tap' : 'Touch and hold'}{' '}
            </span>
          </>
        )}
        {timerHint(status, isInspectionEnabled)}
      </p>
      {/* Keeps its height while empty, so the clock never moves. */}
      <p className="h-5 font-mono text-sm text-muted-foreground tabular-nums">
        {isResting && previousSolve && (
          <>
            Previous{' '}
            <span className="font-medium text-foreground">
              {formatSolveWithPenalty(previousSolve)}
            </span>
          </>
        )}
      </p>
      <span role="status" className="sr-only">
        {status === 'STOPPED' && previousSolve
          ? `Solve time ${formatSolveWithPenalty(previousSolve)}`
          : ''}
      </span>
    </section>
  )
}
