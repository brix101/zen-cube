import { toast } from 'sonner'
import { useCubeStore } from '@/stores/useCubeStore'

/** Replaces the scramble and shows a toast with an Undo button, in case the cube was already scrambled. */
export function regenerateScrambleWithUndo() {
  const { scramble: previous, regenerateScramble, restoreScramble } = useCubeStore.getState()
  regenerateScramble()
  // One id, so pressing again replaces the toast instead of stacking them.
  toast('New scramble', {
    id: 'new-scramble',
    action: { label: 'Undo', onClick: () => restoreScramble(previous) },
  })
}
