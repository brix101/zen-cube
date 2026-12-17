import { CircleHelpIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  FACE_MOVES,
  REVERSED_TURN_DIRECTION,
  ROTATION_MOVES,
  SLICE_MOVES,
  WIDE_MOVES,
  type GuideMove,
  type TurnDirection,
} from '@/lib/turnDirections'
import { TurnDiagram } from './TurnDiagram'

const GUIDE_SECTIONS: {
  id: string
  tabLabel: string
  description: string
  moves: readonly GuideMove[]
}[] = [
  {
    id: 'basic',
    tabLabel: 'Basic',
    description: 'One outer layer. Scrambles only use these',
    moves: FACE_MOVES,
  },
  {
    id: 'center',
    tabLabel: 'Center',
    description: 'Only the layer in the middle, used in solving algorithms',
    moves: SLICE_MOVES,
  },
  {
    id: 'wide',
    tabLabel: 'Wide',
    description: 'An outer layer and the center layer next to it, together',
    moves: WIDE_MOVES,
  },
  {
    id: 'rotate',
    tabLabel: 'Rotate',
    description: 'Turn the whole cube in your hands. No layer moves',
    moves: ROTATION_MOVES,
  },
]

function MoveGuideEntry({
  notation,
  alias,
  layers,
  direction,
}: Pick<GuideMove, 'notation' | 'alias' | 'layers'> & {
  direction: TurnDirection
}) {
  return (
    <div className="flex flex-1 flex-col items-center gap-1">
      <TurnDiagram layers={layers} direction={direction} className="size-14 sm:size-16" />
      <span className="font-mono text-base font-medium">
        {notation}
        {alias && (
          <span className="text-sm font-normal text-muted-foreground">
            {' '}
            or {alias}
          </span>
        )}
      </span>
      <span className="text-xs text-muted-foreground">{direction}</span>
    </div>
  )
}

function GuideMoveRow({ move }: { move: GuideMove }) {
  return (
    <li className="grid grid-cols-[4.5rem_1fr] items-center gap-3 border-t pt-3 sm:grid-cols-1">
      <h3 className="text-sm font-medium">{move.layerName}</h3>
      <div className="flex">
        <MoveGuideEntry {...move} />
        <MoveGuideEntry
          {...move}
          notation={`${move.notation}'`}
          alias={move.alias && `${move.alias}'`}
          direction={REVERSED_TURN_DIRECTION[move.direction]}
        />
      </div>
    </li>
  )
}

/** Help button that explains cube notation such as L', M, Rw and x with 2D arrows. */
export function MoveGuideDialog() {
  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button variant="ghost" size="sm" className="pointer-coarse:h-10" />
        }
      >
        <CircleHelpIcon /> How to turn
      </DialogTrigger>
      <DialogContent className="max-h-[90svh] gap-4 overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>How to turn the cube</DialogTitle>
          <DialogDescription>
            Hold it with white on top and green facing you. Every picture is
            seen from the green side.
          </DialogDescription>
        </DialogHeader>

        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-lg bg-muted px-4 py-3 text-sm">
          <dt className="font-mono font-medium">R</dt>
          <dd>One quarter turn</dd>
          <dt className="font-mono font-medium">R&apos;</dt>
          <dd>The same turn, the opposite way</dd>
          <dt className="font-mono font-medium">R2</dt>
          <dd>Turn it twice, in either direction</dd>
        </dl>

        <Tabs defaultValue="basic" className="gap-3">
          <TabsList className="w-full pointer-coarse:h-10!">
            {GUIDE_SECTIONS.map(({ id, tabLabel }) => (
              <TabsTrigger key={id} value={id}>
                {tabLabel}
              </TabsTrigger>
            ))}
          </TabsList>
          {GUIDE_SECTIONS.map(({ id, description, moves }) => (
            <TabsContent key={id} value={id} className="grid gap-3">
              <p className="text-muted-foreground">{description}</p>
              <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
                {moves.map((move) => (
                  <GuideMoveRow key={move.notation} move={move} />
                ))}
              </ul>
            </TabsContent>
          ))}
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
