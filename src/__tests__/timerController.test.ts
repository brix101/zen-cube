import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { TimerController } from '@/lib/timerController'
import type { TimerStatus } from '@/lib/repository/types'

let status: TimerStatus
let settings: { holdDelayMs: number; isInspectionEnabled: boolean }
const onSolveFinished = vi.fn()
let timer: TimerController

beforeEach(() => {
  vi.useFakeTimers()
  onSolveFinished.mockClear()
  status = 'IDLE'
  settings = { holdDelayMs: 350, isInspectionEnabled: false }
  timer = new TimerController({
    getSettings: () => settings,
    onStatusChange: (next) => (status = next),
    onSolveFinished,
  })
})
afterEach(() => vi.useRealTimers())

const holdAndRelease = (ms: number) => {
  timer.press()
  vi.advanceTimersByTime(ms)
  timer.release()
}

it('goes back to idle when released before the hold delay', () => {
  timer.press()
  expect(status).toBe('HOLDING')
  vi.advanceTimersByTime(349)
  timer.release()
  expect(status).toBe('IDLE')
  vi.advanceTimersByTime(1000)
  expect(status).toBe('IDLE')
})

it('starts on release once ready and records the elapsed time', () => {
  timer.press()
  vi.advanceTimersByTime(350)
  expect(status).toBe('READY')
  timer.release()
  expect(status).toBe('RUNNING')
  vi.advanceTimersByTime(12_345)
  timer.press()
  expect(status).toBe('STOPPED')
  expect(onSolveFinished).toHaveBeenCalledExactlyOnceWith({ timeMs: 12_345, penalty: 'NONE' })
})

it('needs a release after stopping before it can start again', () => {
  holdAndRelease(350)
  timer.press()
  timer.press()
  vi.advanceTimersByTime(1000)
  expect(status).toBe('STOPPED')
  timer.release()
  expect(status).toBe('STOPPED')
  timer.press()
  expect(status).toBe('HOLDING')
})

it.each([
  [14_000, 'NONE'],
  [16_000, '+2'],
  [18_000, 'DNF'],
])('after %i ms of inspection the penalty is %s', (inspectedMs, penalty) => {
  settings.isInspectionEnabled = true
  timer.press()
  expect(status).toBe('IDLE')
  timer.release()
  expect(status).toBe('INSPECTION')
  vi.advanceTimersByTime(inspectedMs - 350)
  holdAndRelease(350)
  expect(status).toBe('RUNNING')
  vi.advanceTimersByTime(9000)
  timer.press()
  expect(onSolveFinished).toHaveBeenCalledWith({ timeMs: 9000, penalty })
})

it('returns to inspection after a short hold, and can abandon it', () => {
  settings.isInspectionEnabled = true
  holdAndRelease(0)
  holdAndRelease(100)
  expect(status).toBe('INSPECTION')
  timer.abandonInspection()
  expect(status).toBe('IDLE')
  expect(timer.inspectedMs()).toBeNull()
})

it('drops a hold on focus loss but keeps a running solve going', () => {
  timer.press()
  vi.advanceTimersByTime(400)
  timer.cancelHold()
  expect(status).toBe('IDLE')
  holdAndRelease(350)
  timer.cancelHold()
  expect(status).toBe('RUNNING')
})
