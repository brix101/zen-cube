import { useEffect, type RefObject } from 'react'
import type { TimerController } from '@/lib/timerController'
import { useCubeStore } from '@/stores/useCubeStore'

const OPEN_OVERLAY_SELECTOR = ['dialog', 'alertdialog', 'menu', 'listbox']
  .map((role) => `[role="${role}"]:not([data-closed])`)
  .join(',')

function isTypingOrOverlayOpen() {
  const focused = document.activeElement
  return (
    (focused instanceof HTMLElement &&
      (focused.isContentEditable ||
        focused.matches('input, textarea, select'))) ||
    document.querySelector(OPEN_OVERLAY_SELECTOR) !== null
  )
}

/** The tap that stops the timer would otherwise click whatever reappears under the finger. */
function swallowNextClick() {
  const swallow = (event: MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
  }
  window.addEventListener('click', swallow, { capture: true, once: true })
  window.addEventListener(
    'pointerup',
    () =>
      setTimeout(
        () => window.removeEventListener('click', swallow, { capture: true }),
        350,
      ),
    { once: true },
  )
}

/**
 * Connects Spacebar and touch-and-hold to the timer. While running, any key or tap stops it.
 * Space always belongs to the timer, even with a button focused; Enter still activates buttons.
 */
export function useTimerInput(
  timer: TimerController,
  touchZoneRef: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    const heldInputs = new Set<string>()
    const isRunning = () => useCubeStore.getState().timerStatus === 'RUNNING'

    const claimEvent = (event: Event) => {
      event.preventDefault()
      event.stopPropagation()
    }
    const pressInput = (input: string) => {
      heldInputs.add(input)
      timer.press()
    }
    const releaseInput = (input: string) => {
      if (!heldInputs.delete(input)) return false
      if (heldInputs.size === 0) timer.release()
      return true
    }
    const dropHeldInputs = () => {
      heldInputs.clear()
      timer.cancelHold()
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (isRunning()) {
        claimEvent(event)
        if (!event.repeat) pressInput(event.code)
        return
      }
      if (isTypingOrOverlayOpen()) return
      if (event.code === 'Escape') timer.abandonInspection()
      if (event.code !== 'Space') return
      if (event.metaKey || event.ctrlKey || event.altKey) return
      claimEvent(event)
      if (!event.repeat) pressInput('Space')
    }
    const onKeyUp = (event: KeyboardEvent) => {
      if (releaseInput(event.code)) claimEvent(event)
      // macOS sends no keyup for keys released while Cmd is down.
      if (event.key === 'Meta') dropHeldInputs()
    }
    const onPointerDown = (event: PointerEvent) => {
      const input = `pointer-${event.pointerId}`
      if (isRunning()) {
        swallowNextClick()
        pressInput(input)
        return
      }
      const isTouchOnTimer =
        event.pointerType !== 'mouse' &&
        event.target instanceof Node &&
        touchZoneRef.current?.contains(event.target)
      if (isTouchOnTimer && !isTypingOrOverlayOpen()) pressInput(input)
    }
    const onPointerUp = (event: PointerEvent) => {
      releaseInput(`pointer-${event.pointerId}`)
    }
    const onPointerCancel = (event: PointerEvent) => {
      if (heldInputs.has(`pointer-${event.pointerId}`)) dropHeldInputs()
    }

    const capture = { capture: true }
    window.addEventListener('keydown', onKeyDown, capture)
    window.addEventListener('keyup', onKeyUp, capture)
    window.addEventListener('pointerdown', onPointerDown, capture)
    window.addEventListener('pointerup', onPointerUp, capture)
    window.addEventListener('pointercancel', onPointerCancel, capture)
    window.addEventListener('blur', dropHeldInputs)
    return () => {
      window.removeEventListener('keydown', onKeyDown, capture)
      window.removeEventListener('keyup', onKeyUp, capture)
      window.removeEventListener('pointerdown', onPointerDown, capture)
      window.removeEventListener('pointerup', onPointerUp, capture)
      window.removeEventListener('pointercancel', onPointerCancel, capture)
      window.removeEventListener('blur', dropHeldInputs)
      timer.reset()
    }
  }, [timer, touchZoneRef])
}
