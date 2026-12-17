import { toast } from 'sonner'
import type { Solve } from '@/lib/repository/types'
import { toastOnSaveError } from '@/lib/saveErrorToast'
import { formatSolveWithPenalty } from '@/lib/wcaStats'
import { useCubeStore } from '@/stores/useCubeStore'

/** Soft-deletes a solve and shows a toast with an Undo button. */
export async function deleteSolveWithUndo(solve: Solve) {
  const { deleteSolve, restoreSolve } = useCubeStore.getState()
  if (!(await toastOnSaveError(deleteSolve(solve.id), 'Could not delete the solve'))) {
    return
  }
  toast(`Deleted ${formatSolveWithPenalty(solve)}`, {
    action: {
      label: 'Undo',
      onClick: () =>
        void toastOnSaveError(
          restoreSolve(solve.id),
          'Could not restore the solve',
        ),
    },
  })
}
