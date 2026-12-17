import { Suspense, lazy, useMemo } from 'react'
import { ChevronDownIcon } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible'
import { Separator } from '@/components/ui/separator'
import { applyScramble } from '@/lib/cubeEngine'
import { useCubeStore } from '@/stores/useCubeStore'
import { useSettingsStore } from '@/stores/useSettingsStore'
import { Cube2DNet } from './Cube2DNet'
import { WebGLErrorBoundary } from './WebGLErrorBoundary'

// Three.js is most of the bundle, so the timer does not wait for it.
const Cube3D = lazy(() => import('./Cube3D'))

/** The scrambled cube as an interactive 3D view above its flat net. */
export function CubePreviewCard() {
  const scramble = useCubeStore((state) => state.scramble)
  const isOpen = useSettingsStore((state) => state.isVisualizerOpen)
  const updateSettings = useSettingsStore((state) => state.updateSettings)
  const cubeState = useMemo(() => applyScramble(scramble), [scramble])

  return (
    <Card className="gap-0 py-0">
      <Collapsible
        open={isOpen}
        onOpenChange={(isVisualizerOpen) => updateSettings({ isVisualizerOpen })}
      >
        <CollapsibleTrigger className="group flex w-full items-center justify-between px-4 py-3 text-sm font-medium">
          Scrambled cube
          <ChevronDownIcon className="size-4 text-muted-foreground transition-transform group-data-panel-open:rotate-180" />
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent className="space-y-4 pb-4">
            <div className="h-60">
              <WebGLErrorBoundary>
                <Suspense fallback={null}>
                  <Cube3D cubeState={cubeState} />
                </Suspense>
              </WebGLErrorBoundary>
            </div>
            <Separator />
            <Cube2DNet cubeState={cubeState} className="mx-auto w-full max-w-72" />
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  )
}
