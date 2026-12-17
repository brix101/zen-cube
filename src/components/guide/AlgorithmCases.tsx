import { IsometricCube } from '@/components/cube/IsometricCube'
import { LastLayerDiagram } from '@/components/cube/LastLayerDiagram'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { layoutSolvedBy, type StickerLayout } from '@/lib/algorithmEngine'
import type { AlgorithmGroup, CaseDrawingStyle } from '@/lib/algorithmSets'
import { YELLOW_ON_TOP_COLORS } from '@/lib/cubeDiagramColors'
import type { SolvingCase } from '@/lib/solvingAlgorithms'
import { AlgorithmStrip } from './AlgorithmStrip'

function CasePicture({
  start,
  style: { view, isShown, hasMoveArrows },
}: {
  start: StickerLayout
  style: CaseDrawingStyle
}) {
  const shared = {
    layout: start,
    colors: YELLOW_ON_TOP_COLORS,
    isShown,
    className: 'w-20 shrink-0',
  }
  return view === 'cube' ? (
    <IsometricCube {...shared} />
  ) : (
    <LastLayerDiagram {...shared} hasMoveArrows={hasMoveArrows} />
  )
}

interface AlgorithmCaseProps {
  solvingCase: SolvingCase
  style: CaseDrawingStyle
}

/** Case with every turn drawn below it on the page. */
function WrittenOutCase({ solvingCase: { name, algorithm }, style }: AlgorithmCaseProps) {
  const start = layoutSolvedBy(algorithm)
  return (
    <li>
      <div className="mb-4 flex items-center gap-4">
        <CasePicture start={start} style={style} />
        <div className="min-w-0">
          <h4 className="text-muted-foreground">
            {style.stage} {name}
          </h4>
          <p className="font-mono text-lg">{algorithm}</p>
        </div>
      </div>
      <AlgorithmStrip
        algorithm={algorithm}
        start={start}
        colors={YELLOW_ON_TOP_COLORS}
        isShown={style.isShown}
      />
    </li>
  )
}

/** Case that opens a dialog with every turn when pressed. */
function PressableCase({ solvingCase: { name, algorithm }, style }: AlgorithmCaseProps) {
  const start = layoutSolvedBy(algorithm)
  const title = `${style.stage} ${name}`
  return (
    <li>
      <Dialog>
        <DialogTrigger className="flex w-full items-center gap-4 rounded-lg p-2 text-left transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
          <CasePicture start={start} style={style} />
          <span className="min-w-0">
            <span className="block text-sm text-muted-foreground">{title}</span>
            <span className="block font-mono text-sm leading-6 font-medium">{algorithm}</span>
          </span>
        </DialogTrigger>
        <DialogContent className="max-h-[90svh] gap-6 overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription className="font-mono">{algorithm}</DialogDescription>
          </DialogHeader>
          <AlgorithmStrip
            algorithm={algorithm}
            start={start}
            colors={YELLOW_ON_TOP_COLORS}
            isShown={style.isShown}
          />
        </DialogContent>
      </Dialog>
    </li>
  )
}

/** One subheading of the algorithms page with its cases. */
export function AlgorithmGroupSection({
  group: { id, title, cases, style },
  isWrittenOut,
}: {
  group: AlgorithmGroup
  isWrittenOut: boolean
}) {
  return (
    <section id={id} className="mt-10 scroll-mt-16 lg:scroll-mt-6">
      <h3 className="text-lg font-medium">{title}</h3>
      {isWrittenOut ? (
        <ul className="mt-4 grid gap-10">
          {cases.map((solvingCase) => (
            <WrittenOutCase key={solvingCase.id} solvingCase={solvingCase} style={style} />
          ))}
        </ul>
      ) : (
        <ul className="-mx-2 mt-2 grid gap-x-4 gap-y-1 sm:grid-cols-2">
          {cases.map((solvingCase) => (
            <PressableCase key={solvingCase.id} solvingCase={solvingCase} style={style} />
          ))}
        </ul>
      )}
    </section>
  )
}
