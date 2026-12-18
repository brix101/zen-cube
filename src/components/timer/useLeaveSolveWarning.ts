import { useEffect } from 'react'
import { useCubeStore } from '@/stores/useCubeStore'

/** Asks the browser to confirm leaving or refreshing the page while inspection or a solve is in progress. */
export function useLeaveSolveWarning() {
  const isSolveInProgress = useCubeStore(
    ({ timerStatus }) => timerStatus !== 'IDLE' && timerStatus !== 'STOPPED',
  )
  useEffect(() => {
    if (!isSolveInProgress) return
    const warnBeforeLeaving = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener('beforeunload', warnBeforeLeaving)
    return () => window.removeEventListener('beforeunload', warnBeforeLeaving)
  }, [isSolveInProgress])
}
