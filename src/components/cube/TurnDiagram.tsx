import { cn } from 'cn'
import type { TurnDirection, TurnedLayers } from '@/lib/turnDirections'

const STRAIGHT_ARROW_ANGLE: Partial<Record<TurnDirection, number>> = {
  right: 0,
  down: 90,
  left: 180,
  up: 270,
}

const stickerCenter = (position: number) => 16 + position * 16

function StraightArrow({ x, y, direction }: { x: number; y: number; direction: TurnDirection }) {
  return (
    <path
      d="M-17 0H17M10 -6L17 0L10 6"
      transform={`translate(${x} ${y}) rotate(${STRAIGHT_ARROW_ANGLE[direction]})`}
    />
  )
}

/** Three quarters of a circle, drawn clockwise and mirrored for counterclockwise. */
function CircularArrow({ radius, direction }: { radius: number; direction: TurnDirection }) {
  return (
    <path
      d={`M0 ${-radius}A${radius} ${radius} 0 1 1 ${-radius} 0M${-radius - 5} 6L${-radius} 0L${-radius + 6} 5`}
      transform={`translate(32 32) scale(${direction === 'clockwise' ? 1 : -1} 1)`}
    />
  )
}

/** The front face as nine stickers, with the turning ones filled. */
function FrontFaceStickers({ isTurning }: { isTurning: (column: number, row: number) => boolean }) {
  return Array.from({ length: 9 }, (_, index) => {
    const column = index % 3
    const row = Math.floor(index / 3)
    return (
      <rect
        key={index}
        x={stickerCenter(column) - 7.25}
        y={stickerCenter(row) - 7.25}
        width={14.5}
        height={14.5}
        rx={2.5}
        className={isTurning(column, row) ? 'fill-foreground' : 'fill-diagram-idle'}
      />
    )
  })
}

/** Front, center and back layers stacked away from the viewer, for turns the front face hides. */
function LayerStack({ positions }: { positions: readonly number[] }) {
  return [2, 1, 0].map((position) => (
    <rect
      key={position}
      x={14 + position * 7}
      y={28 - position * 7}
      width={22}
      height={22}
      rx={4}
      strokeWidth={2}
      className={cn(
        'stroke-popover',
        positions.includes(position) ? 'fill-foreground' : 'fill-diagram-idle',
      )}
    />
  ))
}

/** Flat picture of one turn, looking at the front face. The turning layers are filled. */
export function TurnDiagram({
  layers: { axis, positions },
  direction,
  className,
}: {
  layers: TurnedLayers
  direction: TurnDirection
  className?: string
}) {
  const isOnlyFront = axis === 'depth' && positions.length === 1 && positions[0] === 0
  const isStack = axis === 'depth' && !isOnlyFront
  return (
    <svg viewBox="-2 -2 68 68" aria-hidden="true" className={className}>
      {isStack ? (
        <LayerStack positions={positions} />
      ) : (
        <FrontFaceStickers
          isTurning={(column, row) =>
            isOnlyFront || positions.includes(axis === 'column' ? column : row)
          }
        />
      )}
      <g
        fill="none"
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={isStack ? 'stroke-foreground' : 'stroke-popover'}
      >
        {axis === 'depth' ? (
          <CircularArrow radius={isStack ? 29 : 14} direction={direction} />
        ) : (
          positions.map((position) => (
            <StraightArrow
              key={position}
              x={axis === 'column' ? stickerCenter(position) : 32}
              y={axis === 'row' ? stickerCenter(position) : 32}
              direction={direction}
            />
          ))
        )}
      </g>
    </svg>
  )
}
