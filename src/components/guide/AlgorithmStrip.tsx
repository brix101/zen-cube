import { IsometricCube } from '@/components/cube/IsometricCube'
import {
  applyAlgorithmMove,
  formatAlgorithmMove,
  parseAlgorithm,
  type StickerLayout,
} from '@/lib/algorithmEngine'
import type { CubeHoldColors, ShownStickerFilter } from '@/lib/cubeDiagramColors'
import { describeAlgorithmMove } from '@/lib/turnDirections'

/** Algorithm as a row of cube pictures, one per turn, each showing the cube just before that turn. */
export function AlgorithmStrip({
  algorithm,
  start,
  colors,
  isShown,
}: {
  algorithm: string
  start: StickerLayout
  colors: CubeHoldColors
  isShown: ShownStickerFilter
}) {
  let layout = start
  const frames = parseAlgorithm(algorithm).map((move) => {
    const before = layout
    layout = applyAlgorithmMove(layout, move)
    return { before, move, ...describeAlgorithmMove(move) }
  })
  return (
    <ol className="grid grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-x-2 gap-y-4">
      {frames.map(({ before, move, layers, direction, words }, index) => (
        <li key={index} className="flex flex-col items-center text-center">
          <IsometricCube
            layout={before}
            colors={colors}
            isShown={isShown}
            arrows={{ layers, direction, isHalfTurn: move.quarterTurns === 2 }}
            className="w-20"
          />
          <span className="mt-1 font-mono text-base font-medium">{formatAlgorithmMove(move)}</span>
          <span className="text-xs text-balance text-muted-foreground">{words}</span>
        </li>
      ))}
      <li className="flex flex-col items-center text-center">
        <IsometricCube layout={layout} colors={colors} isShown={isShown} className="w-20" />
        <span className="mt-1 text-base font-medium">Result</span>
      </li>
    </ol>
  )
}
