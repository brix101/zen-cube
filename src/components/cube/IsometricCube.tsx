import { stickerHomeFace, type StickerLayout } from '@/lib/algorithmEngine'
import {
  CUBE_BODY_COLOR,
  UNIMPORTANT_STICKER_COLOR,
  type CubeHoldColors,
  type ShownStickerFilter,
} from '@/lib/cubeDiagramColors'
import type { TurnDirection, TurnedLayers } from '@/lib/turnDirections'

type Point = readonly [number, number]
type VisibleFace = 'U' | 'F' | 'R'

const CELL = 20
const SLANT_X = Math.cos(Math.PI / 6)

/** Where each visible face starts, and which way its columns and rows run on screen. */
const FACE_PLANES: Record<VisibleFace, { origin: Point; column: Point; row: Point }> = {
  U: { origin: [0, -3], column: [SLANT_X, 0.5], row: [-SLANT_X, 0.5] },
  F: { origin: [-3 * SLANT_X, -1.5], column: [SLANT_X, 0.5], row: [0, 1] },
  R: { origin: [0, 0], column: [SLANT_X, -0.5], row: [0, 1] },
}

const projectToScreen = (face: VisibleFace, column: number, row: number) => {
  const plane = FACE_PLANES[face]
  const x = plane.origin[0] + plane.column[0] * column + plane.row[0] * row
  const y = plane.origin[1] + plane.column[1] * column + plane.row[1] * row
  return `${(x * CELL).toFixed(2)} ${(y * CELL).toFixed(2)}`
}

const polygonPoints = (face: VisibleFace, points: Point[]) =>
  points.map(([column, row]) => projectToScreen(face, column, row)).join(' ')

/** Arrow line for one layer. Front and back layers draw on top, where clockwise runs to the right. */
function layerArrowPath(
  axis: TurnedLayers['axis'],
  position: number,
  direction: TurnDirection,
  isHalfTurn: boolean,
) {
  const face: VisibleFace = axis === 'depth' ? 'U' : 'F'
  const across = (axis === 'depth' ? 2 - position : position) + 0.5
  const isForward = direction === 'right' || direction === 'down' || direction === 'clockwise'
  const at = (along: number, side: number) => {
    const distance = isForward ? along : 3 - along
    return axis === 'column'
      ? projectToScreen(face, across + side, distance)
      : projectToScreen(face, distance, across + side)
  }
  const head = (tip: number) => `M${at(tip - 0.5, -0.32)}L${at(tip, 0)}L${at(tip - 0.5, 0.32)}`
  return `M${at(0.3, 0)}L${at(2.7, 0)}${head(2.7)}${isHalfTurn ? head(2.15) : ''}`
}

/** Arrows that show one turn on an isometric cube. A half turn gets a double arrowhead. */
export interface TurnArrows {
  layers: TurnedLayers
  direction: TurnDirection
  isHalfTurn: boolean
}

/** Cube picture seen from above the front right edge, with optional arrows for the next turn. */
export function IsometricCube({
  layout,
  colors,
  isShown,
  arrows,
  label,
  className,
}: {
  layout: StickerLayout
  colors: CubeHoldColors
  isShown: ShownStickerFilter
  arrows?: TurnArrows
  /** Leave out when the text next to the picture already says the same. */
  label?: string
  className?: string
}) {
  return (
    <svg
      viewBox="-55 -63 110 126"
      className={className}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      {(['U', 'F', 'R'] as const).map((face) => (
        <g key={face}>
          <polygon
            points={polygonPoints(face, [[0, 0], [3, 0], [3, 3], [0, 3]])}
            fill={CUBE_BODY_COLOR}
            stroke={CUBE_BODY_COLOR}
            strokeWidth={4}
            strokeLinejoin="round"
          />
          {layout[face].map((sticker, index) => {
            const column = index % 3
            const row = Math.floor(index / 3)
            const fill = isShown(sticker)
              ? colors[stickerHomeFace(sticker)]
              : UNIMPORTANT_STICKER_COLOR
            return (
              <polygon
                key={index}
                points={polygonPoints(face, [
                  [column + 0.12, row + 0.12],
                  [column + 0.88, row + 0.12],
                  [column + 0.88, row + 0.88],
                  [column + 0.12, row + 0.88],
                ])}
                fill={fill}
                stroke={fill}
                strokeWidth={2}
                strokeLinejoin="round"
              />
            )
          })}
        </g>
      ))}
      {arrows?.layers.positions.map((position) => {
        const path = layerArrowPath(
          arrows.layers.axis,
          position,
          arrows.direction,
          arrows.isHalfTurn,
        )
        return (
          <g key={position} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={path} stroke="#ffffff" strokeWidth={6.5} />
            <path d={path} stroke={CUBE_BODY_COLOR} strokeWidth={3.5} />
          </g>
        )
      })}
    </svg>
  )
}
