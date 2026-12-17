import { STICKER_COLOR_HEX } from '@/lib/cubeEngine'
import type { CubeState, Face } from '@/lib/repository/types'

/** Top-left corner of each face in the unfolded net, counted in faces. */
const NET_FACE_POSITION: Record<Face, { column: number; row: number }> = {
  U: { column: 1, row: 0 },
  L: { column: 0, row: 1 },
  F: { column: 1, row: 1 },
  R: { column: 2, row: 1 },
  B: { column: 3, row: 1 },
  D: { column: 1, row: 2 },
}
const FACES = Object.keys(NET_FACE_POSITION) as Face[]

const STICKER_PITCH = 10
const FACE_PITCH = STICKER_PITCH * 3 + 3

/** Flat unfolded cube: U above F, D below it, and L F R B in a row. */
export function Cube2DNet({
  cubeState,
  className,
}: {
  cubeState: CubeState
  className?: string
}) {
  return (
    <svg
      viewBox={`0 0 ${FACE_PITCH * 4 - 3} ${FACE_PITCH * 3 - 3}`}
      role="img"
      aria-label="Unfolded view of the scrambled cube"
      className={className}
    >
      {FACES.map((face) => {
        const { column, row } = NET_FACE_POSITION[face]
        return (
          <g
            key={face}
            data-face={face}
            transform={`translate(${column * FACE_PITCH} ${row * FACE_PITCH})`}
          >
            {cubeState[face].map((color, index) => (
              <rect
                key={index}
                x={(index % 3) * STICKER_PITCH + 0.5}
                y={Math.floor(index / 3) * STICKER_PITCH + 0.5}
                width={STICKER_PITCH - 1}
                height={STICKER_PITCH - 1}
                rx={1.5}
                fill={STICKER_COLOR_HEX[color]}
                className="stroke-black/25"
                strokeWidth={0.5}
              />
            ))}
          </g>
        )
      })}
    </svg>
  )
}
