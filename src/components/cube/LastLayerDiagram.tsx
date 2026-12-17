import { stickerHomeFace, type StickerId, type StickerLayout } from '@/lib/algorithmEngine'
import {
  CUBE_BODY_COLOR,
  UNIMPORTANT_STICKER_COLOR,
  type CubeHoldColors,
  type ShownStickerFilter,
} from '@/lib/cubeDiagramColors'

const CELL = 20
const cellCenter = (index: number): [number, number] => [
  (index % 3) * CELL + CELL / 2,
  Math.floor(index / 3) * CELL + CELL / 2,
]

/** Upper row of each side, drawn as thin bars around the top. Back and right read mirrored from above. */
const sideBars = (layout: StickerLayout) =>
  [0, 1, 2].flatMap((i) => [
    { id: `F${i}`, sticker: layout.F[i], x: i * CELL + 2, y: 62, width: 16, height: 6 },
    { id: `B${i}`, sticker: layout.B[i], x: (2 - i) * CELL + 2, y: -8, width: 16, height: 6 },
    { id: `L${i}`, sticker: layout.L[i], x: -8, y: i * CELL + 2, width: 6, height: 16 },
    { id: `R${i}`, sticker: layout.R[i], x: 62, y: (2 - i) * CELL + 2, width: 6, height: 16 },
  ])

/** Arrow from where a top piece is to where it belongs. */
function pieceMovePath(from: number, to: number) {
  const [x1, y1] = cellCenter(from)
  const [x2, y2] = cellCenter(to)
  const length = Math.hypot(x2 - x1, y2 - y1)
  const [dx, dy] = [(x2 - x1) / length, (y2 - y1) / length]
  const [tipX, tipY] = [x2 - dx * 3, y2 - dy * 3]
  const barb = (side: number) =>
    `${tipX - dx * 5 - dy * 3.5 * side} ${tipY - dy * 5 + dx * 3.5 * side}`
  return `M${x1 + dx * 3} ${y1 + dy * 3}L${tipX} ${tipY}M${barb(1)}L${tipX} ${tipY}L${barb(-1)}`
}

/** Top layer seen from straight above. The lower edge of the picture is the side facing you. */
export function LastLayerDiagram({
  layout,
  colors,
  isShown,
  hasMoveArrows = false,
  className,
}: {
  layout: StickerLayout
  colors: CubeHoldColors
  isShown: ShownStickerFilter
  /** Draws an arrow from each misplaced piece to its place. */
  hasMoveArrows?: boolean
  className?: string
}) {
  const stickerFill = (sticker: StickerId) =>
    isShown(sticker) ? colors[stickerHomeFace(sticker)] : UNIMPORTANT_STICKER_COLOR
  return (
    <svg viewBox="-11 -11 82 82" aria-hidden="true" className={className}>
      <rect x={-1} y={-1} width={62} height={62} rx={4} fill={CUBE_BODY_COLOR} />
      {layout.U.map((sticker, index) => {
        const [x, y] = cellCenter(index)
        return (
          <rect key={index} x={x - 8.5} y={y - 8.5} width={17} height={17} rx={2} fill={stickerFill(sticker)} />
        )
      })}
      {sideBars(layout).map(({ id, sticker, ...box }) => (
        <rect key={id} {...box} rx={1.5} fill={stickerFill(sticker)} stroke={CUBE_BODY_COLOR} strokeWidth={1} />
      ))}
      {hasMoveArrows &&
        layout.U.map((sticker, index) => {
          const home = Number(sticker[1])
          if (home === index || !isShown(sticker)) return null
          return (
            <path
              key={index}
              d={pieceMovePath(index, home)}
              fill="none"
              stroke={CUBE_BODY_COLOR}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )
        })}
    </svg>
  )
}
