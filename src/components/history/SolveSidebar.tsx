import { memo, useState } from 'react'
import { cn } from 'cn'
import { Trash2Icon } from 'lucide-react'
import { focusModeFadeClass, useIsFocusMode } from '@/components/timer/FocusModeFade'
import { Button } from '@/components/ui/button'
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
} from '@/components/ui/sidebar'
import type { Penalty, Solve } from '@/lib/repository/types'
import { formatSolveWithPenalty } from '@/lib/wcaStats'
import { useCubeStore } from '@/stores/useCubeStore'
import { SessionSwitcher } from './SessionSwitcher'
import { SolveDetailDialog } from './SolveDetailDialog'
import { deleteSolveWithUndo } from './deleteSolveWithUndo'
import { setSolvePenalty } from './setSolvePenalty'

function PenaltyToggle({ solve, penalty }: { solve: Solve; penalty: Penalty }) {
  const isApplied = solve.penalty === penalty
  return (
    <Button
      variant="ghost"
      size="xs"
      aria-pressed={isApplied}
      className={cn(
        'px-1.5 pointer-coarse:h-10 pointer-coarse:min-w-10 font-mono text-muted-foreground',
        isApplied && 'bg-accent text-accent-foreground dark:hover:bg-accent',
      )}
      onClick={() => setSolvePenalty(solve.id, isApplied ? 'NONE' : penalty)}
    >
      {penalty}
    </Button>
  )
}

const SolveListRow = memo(function SolveListRow({
  solve,
  number,
  onInspect,
}: {
  solve: Solve
  number: number
  onInspect: (solveId: string) => void
}) {
  return (
    <li className="flex h-9 items-center gap-0.5 rounded-md pr-1 pointer-coarse:h-11 [contain-intrinsic-size:auto_2.25rem] [content-visibility:auto] hover:bg-sidebar-accent">
      <button
        type="button"
        onClick={() => onInspect(solve.id)}
        className="flex min-w-0 flex-1 items-baseline gap-3 rounded-md px-2 py-1.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        <span className="w-8 shrink-0 text-right text-xs text-muted-foreground tabular-nums">
          {number}
        </span>
        <span className="font-mono text-sm font-medium tabular-nums">
          {formatSolveWithPenalty(solve)}
        </span>
        {solve.comment && (
          <span className="truncate text-xs text-muted-foreground">
            {solve.comment}
          </span>
        )}
      </button>
      <PenaltyToggle solve={solve} penalty="+2" />
      <PenaltyToggle solve={solve} penalty="DNF" />
      <Button
        variant="ghost"
        size="icon-xs"
        className="text-muted-foreground hover:text-destructive pointer-coarse:size-10"
        aria-label={`Delete solve ${number}`}
        onClick={() => void deleteSolveWithUndo(solve)}
      >
        <Trash2Icon />
      </Button>
    </li>
  )
})

/** Session switcher and solve history, newest first. A drawer on mobile. */
export function SolveSidebar() {
  const solves = useCubeStore((state) => state.solves)
  const [inspectedSolveId, setInspectedSolveId] = useState<string | null>(null)
  const isFocusMode = useIsFocusMode()

  return (
    <>
      <Sidebar inert={isFocusMode} className={focusModeFadeClass(isFocusMode)}>
        <SidebarHeader className="p-3">
          <SessionSwitcher />
        </SidebarHeader>
        <SidebarContent className="px-2 pb-3">
          {solves.length === 0 ? (
            <p className="px-2 py-6 text-center text-sm text-muted-foreground">
              Your solves will appear here
            </p>
          ) : (
            <ol reversed aria-label="Solves" >
              {solves.map((_, i) => {
                const index = solves.length - 1 - i
                return (
                  <SolveListRow
                    key={solves[index].id}
                    solve={solves[index]}
                    number={index + 1}
                    onInspect={setInspectedSolveId}
                  />
                )
              })}
            </ol>
          )}
        </SidebarContent>
      </Sidebar>
      <SolveDetailDialog
        solveId={inspectedSolveId}
        onClose={() => setInspectedSolveId(null)}
      />
    </>
  )
}
