import type { Penalty } from '@/lib/repository/types'
import { toastOnSaveError } from '@/lib/saveErrorToast'
import { useCubeStore } from '@/stores/useCubeStore'

/** Saves a solve's penalty, with an error toast if it fails. */
export function setSolvePenalty(solveId: string, penalty: Penalty) {
  void toastOnSaveError(
    useCubeStore.getState().updateSolve(solveId, { penalty }),
    'Could not change the penalty',
  )
}
