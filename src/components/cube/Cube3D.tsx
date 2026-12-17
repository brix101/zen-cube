import { useRef, type ComponentRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { RotateCcwIcon } from 'lucide-react'
import {
  MeshLambertMaterial,
  MeshStandardMaterial,
  Shape,
  ShapeGeometry,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { Button } from '@/components/ui/button'
import { STICKER_COLOR_HEX, cubieStickerIndex } from '@/lib/cubeEngine'
import type { Color, CubeState, Face } from '@/lib/repository/types'

type Vector3Tuple = [number, number, number]

const CAMERA_POSITION: Vector3Tuple = [4.5, 3.8, 4.5]
const STICKER_SIZE = 0.84
const STICKER_CORNER_RADIUS = 0.12
const STICKER_OFFSET = 0.492

const FACE_PLACEMENT: Record<
  Face,
  { normal: Vector3Tuple; rotation: Vector3Tuple }
> = {
  U: { normal: [0, 1, 0], rotation: [-Math.PI / 2, 0, 0] },
  D: { normal: [0, -1, 0], rotation: [Math.PI / 2, 0, 0] },
  F: { normal: [0, 0, 1], rotation: [0, 0, 0] },
  B: { normal: [0, 0, -1], rotation: [0, Math.PI, 0] },
  R: { normal: [1, 0, 0], rotation: [0, Math.PI / 2, 0] },
  L: { normal: [-1, 0, 0], rotation: [0, -Math.PI / 2, 0] },
}
const FACES = Object.keys(FACE_PLACEMENT) as Face[]

const COORDINATES = [-1, 0, 1]
const OUTER_CUBIE_POSITIONS = COORDINATES.flatMap((x) =>
  COORDINATES.flatMap((y) =>
    COORDINATES.map((z): Vector3Tuple => [x, y, z]),
  ),
).filter(([x, y, z]) => x !== 0 || y !== 0 || z !== 0)

function roundedSquareGeometry(size: number, radius: number) {
  const h = size / 2
  const shape = new Shape()
    .moveTo(-h + radius, -h)
    .lineTo(h - radius, -h)
    .quadraticCurveTo(h, -h, h, -h + radius)
    .lineTo(h, h - radius)
    .quadraticCurveTo(h, h, h - radius, h)
    .lineTo(-h + radius, h)
    .quadraticCurveTo(-h, h, -h, h - radius)
    .lineTo(-h, -h + radius)
    .quadraticCurveTo(-h, -h, -h + radius, -h)
  return new ShapeGeometry(shape, 6)
}

// Shared by all 26 cubies and 54 stickers.
const CUBIE_GEOMETRY = new RoundedBoxGeometry(0.98, 0.98, 0.98, 3, 0.09)
const CUBIE_MATERIAL = new MeshStandardMaterial({
  color: '#0c0c0e',
  roughness: 0.55,
})
const STICKER_GEOMETRY = roundedSquareGeometry(
  STICKER_SIZE,
  STICKER_CORNER_RADIUS,
)
const stickerMaterial = (color: Color) =>
  new MeshLambertMaterial({ color: STICKER_COLOR_HEX[color] })
const STICKER_MATERIALS: Record<Color, MeshLambertMaterial> = {
  W: stickerMaterial('W'),
  Y: stickerMaterial('Y'),
  G: stickerMaterial('G'),
  B: stickerMaterial('B'),
  O: stickerMaterial('O'),
  R: stickerMaterial('R'),
}

function Cubie({
  position,
  cubeState,
}: {
  position: Vector3Tuple
  cubeState: CubeState
}) {
  const [x, y, z] = position
  return (
    <group position={position}>
      <mesh geometry={CUBIE_GEOMETRY} material={CUBIE_MATERIAL} />
      {FACES.map((face) => {
        const { normal, rotation } = FACE_PLACEMENT[face]
        const isOuterFace = normal[0] * x + normal[1] * y + normal[2] * z === 1
        if (!isOuterFace) return null
        return (
          <mesh
            key={face}
            geometry={STICKER_GEOMETRY}
            material={
              STICKER_MATERIALS[cubeState[face][cubieStickerIndex(face, x, y, z)]]
            }
            position={[
              normal[0] * STICKER_OFFSET,
              normal[1] * STICKER_OFFSET,
              normal[2] * STICKER_OFFSET,
            ]}
            rotation={rotation}
          />
        )
      })}
    </group>
  )
}

/** Draggable 3D cube. Renders only when the cube or camera changes, so it costs nothing mid-solve. */
export default function Cube3D({ cubeState }: { cubeState: CubeState }) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null)
  return (
    <div className="relative size-full cursor-grab active:cursor-grabbing">
      <Canvas
        flat
        frameloop="demand"
        dpr={[1, 2]}
        camera={{ position: CAMERA_POSITION, fov: 40 }}
        aria-label="3D view of the scrambled cube. Drag to rotate."
      >
        <ambientLight intensity={2.3} />
        <directionalLight position={[3, 6, 5]} intensity={1.2} />
        <directionalLight position={[-3, -6, -5]} intensity={0.8} />
        <group dispose={null}>
          {OUTER_CUBIE_POSITIONS.map((position) => (
            <Cubie
              key={position.join()}
              position={position}
              cubeState={cubeState}
            />
          ))}
        </group>
        <OrbitControls
          ref={controlsRef}
          enablePan={false}
          minDistance={4}
          maxDistance={10}
        />
      </Canvas>
      <Button
        variant="ghost"
        size="icon-sm"
        className="absolute right-0 bottom-0 text-muted-foreground"
        aria-label="Reset view"
        title="Reset view"
        onClick={() => controlsRef.current?.reset()}
      >
        <RotateCcwIcon />
      </Button>
    </div>
  )
}
