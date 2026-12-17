import { CopyIcon, RefreshCwIcon } from 'lucide-react'
import { toast } from 'sonner'
import { MoveGuideDialog } from '@/components/cube/MoveGuideDialog'
import { Button } from '@/components/ui/button'
import { useCubeStore } from '@/stores/useCubeStore'

const MOVES_PER_GROUP = 5

function groupScrambleMoves(scramble: string): string[][] {
  const moves = scramble.split(' ')
  return Array.from(
    { length: Math.ceil(moves.length / MOVES_PER_GROUP) },
    (_, i) => moves.slice(i * MOVES_PER_GROUP, (i + 1) * MOVES_PER_GROUP),
  )
}

/** The current scramble in groups of five moves, always two lines so the timer never shifts. With copy, regenerate and move guide buttons. */
export function ScrambleBar() {
  const scramble = useCubeStore((state) => state.scramble)
  const regenerateScramble = useCubeStore((state) => state.regenerateScramble)
  const isBetweenSolves = useCubeStore(
    ({ timerStatus }) => timerStatus === 'IDLE' || timerStatus === 'STOPPED',
  )

  const copyScramble = async () => {
    try {
      await navigator.clipboard.writeText(scramble)
      toast.success('Scramble copied')
    } catch {
      toast.error('Could not copy the scramble')
    }
  }

  return (
    <section
      aria-label="Scramble"
      className="flex flex-col items-center gap-3"
    >
      <p className="grid grid-cols-2 gap-x-5 gap-y-2 font-mono text-[clamp(1rem,5vw,1.5rem)] leading-8 font-medium sm:gap-x-10">
        {groupScrambleMoves(scramble).map((moves, groupIndex) => (
          <span key={groupIndex} className="flex gap-2 sm:gap-4">
            {moves.map((move, index) => (
              <span key={index} className="w-[2ch] text-left">
                {move}{' '}
              </span>
            ))}
          </span>
        ))}
      </p>
      <p className="text-center text-sm text-balance text-muted-foreground">
        Start solved. Keep the white center on top and the green center in front
      </p>
      <div className="flex flex-wrap justify-center gap-1 text-muted-foreground">
        <Button variant="ghost" size="sm" className="pointer-coarse:h-10" onClick={copyScramble}>
          <CopyIcon /> Copy
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="pointer-coarse:h-10"
          disabled={!isBetweenSolves}
          onClick={regenerateScramble}
        >
          <RefreshCwIcon /> New scramble
        </Button>
        <MoveGuideDialog />
      </div>
    </section>
  )
}
