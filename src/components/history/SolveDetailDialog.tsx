import { useState, type FormEvent } from 'react'
import { Trash2Icon } from 'lucide-react'
import { Cube2DNet } from '@/components/cube/Cube2DNet'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { applyScramble } from '@/lib/cubeEngine'
import type { CubeState, Penalty, Solve } from '@/lib/repository/types'
import { toastOnSaveError } from '@/lib/saveErrorToast'
import { formatSolveWithPenalty } from '@/lib/wcaStats'
import { useCubeStore } from '@/stores/useCubeStore'
import { deleteSolveWithUndo } from './deleteSolveWithUndo'
import { setSolvePenalty } from './setSolvePenalty'

const PENALTY_OPTIONS: { penalty: Penalty; label: string }[] = [
  { penalty: 'NONE', label: 'No penalty' },
  { penalty: '+2', label: '+2' },
  { penalty: 'DNF', label: 'DNF' },
]

// Imported files can hold a scramble this app cannot draw.
function cubeStateOrNull(scramble: string): CubeState | null {
  try {
    return applyScramble(scramble)
  } catch {
    return null
  }
}

function SolveDetails({ solve, onClose }: { solve: Solve; onClose: () => void }) {
  const updateSolve = useCubeStore((state) => state.updateSolve)
  const [comment, setComment] = useState(solve.comment ?? '')
  const cubeState = cubeStateOrNull(solve.scramble)

  const saveComment = async (event: FormEvent) => {
    event.preventDefault()
    const isSaved = await toastOnSaveError(
      updateSolve(solve.id, { comment: comment.trim() }),
      'Could not save the note',
    )
    if (isSaved) onClose()
  }

  return (
    <form onSubmit={saveComment} className="grid gap-4">
      <DialogHeader>
        <DialogTitle className="font-mono text-3xl tabular-nums">
          {formatSolveWithPenalty(solve)}
        </DialogTitle>
        <DialogDescription>
          {new Date(solve.createdAt).toLocaleString(undefined, {
            dateStyle: 'medium',
            timeStyle: 'short',
          })}
        </DialogDescription>
      </DialogHeader>

      <ToggleGroup
        variant="outline"
        aria-label="Penalty"
        value={[solve.penalty]}
        onValueChange={([penalty]) => {
          if (penalty) setSolvePenalty(solve.id, penalty as Penalty)
        }}
      >
        {PENALTY_OPTIONS.map(({ penalty, label }) => (
          <ToggleGroupItem
            key={penalty}
            value={penalty}
            className="aria-pressed:border-primary aria-pressed:bg-accent"
          >
            {label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>

      <p className="rounded-lg bg-muted p-3 font-mono text-sm leading-relaxed">
        {solve.scramble}
      </p>
      {cubeState && (
        <Cube2DNet cubeState={cubeState} className="mx-auto w-full max-w-64" />
      )}

      <div className="grid gap-2">
        <Label htmlFor="solve-note">Note</Label>
        <Textarea
          id="solve-note"
          value={comment}
          maxLength={2000}
          onChange={(event) => setComment(event.target.value)}
        />
      </div>

      <DialogFooter className="sm:justify-between">
        <Button
          type="button"
          variant="destructive"
          onClick={() => {
            onClose()
            void deleteSolveWithUndo(solve)
          }}
        >
          <Trash2Icon /> Delete
        </Button>
        <Button type="submit">Save note</Button>
      </DialogFooter>
    </form>
  )
}

/** Shows one solve with its scramble, penalty and note. Open while solveId is set. */
export function SolveDetailDialog({
  solveId,
  onClose,
}: {
  solveId: string | null
  onClose: () => void
}) {
  const solve = useCubeStore((state) =>
    state.solves.find((candidate) => candidate.id === solveId),
  )
  return (
    <Dialog
      open={solve !== undefined}
      onOpenChange={(isOpen) => !isOpen && onClose()}
    >
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-md">
        {solve && <SolveDetails key={solve.id} solve={solve} onClose={onClose} />}
      </DialogContent>
    </Dialog>
  )
}
