import { Suspense, lazy, useEffect, type CSSProperties } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { BookOpenIcon } from 'lucide-react'
import { CubePreviewCard } from '@/components/cube/CubePreviewCard'
import { SolveSidebar } from '@/components/history/SolveSidebar'
import { SettingsDialog } from '@/components/settings/SettingsDialog'
import { ThemeToggle } from '@/components/settings/ThemeToggle'
import { StatsOverview } from '@/components/stats/StatsOverview'
import { FocusModeFade } from '@/components/timer/FocusModeFade'
import { ScrambleBar } from '@/components/timer/ScrambleBar'
import { TimerDisplay } from '@/components/timer/TimerDisplay'
import { buttonVariants } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { Toaster } from '@/components/ui/sonner'
import { toastOnSaveError } from '@/lib/saveErrorToast'
import { useCubeStore } from '@/stores/useCubeStore'
import { useSettingsStore } from '@/stores/useSettingsStore'

const ProgressChart = lazy(() => import('@/components/stats/ProgressChart'))

export const Route = createFileRoute('/')({ component: TimerPage })

function TimerPage() {
  const theme = useSettingsStore((state) => state.theme)

  useEffect(() => {
    void toastOnSaveError(
      useCubeStore.getState().loadSessions(),
      'Could not load your solves',
    )
  }, [])

  return (
    <SidebarProvider style={{ '--sidebar-width': '18rem' } as CSSProperties}>
      <SolveSidebar />
      <SidebarInset className="min-w-0">
        <FocusModeFade className="flex items-center gap-1 px-4 py-3 lg:px-6">
          <SidebarTrigger className="pointer-coarse:size-10" title="Toggle solve history" />
          <h1 className="ml-1 flex-1 text-base font-medium">Zen Cube</h1>
          <Link
            to="/guide"
            className={buttonVariants({ variant: 'ghost', size: 'sm', className: 'pointer-coarse:h-10' })}
          >
            <BookOpenIcon /> Guide
          </Link>
          <ThemeToggle />
          <SettingsDialog />
        </FocusModeFade>

        <div className="mx-auto grid w-full max-w-[100rem] flex-1 grid-cols-[minmax(0,1fr)] gap-4 px-4 pb-4 lg:grid-cols-[minmax(0,1fr)_19rem] lg:grid-rows-[1fr_auto] lg:px-6 lg:pb-6">
          <div className="flex min-w-0 flex-col gap-4">
            <FocusModeFade className="pt-2 lg:pt-6">
              <ScrambleBar />
            </FocusModeFade>
            <TimerDisplay className="min-h-[45svh] flex-1 lg:min-h-64" />
          </div>
          <FocusModeFade className="min-w-0 lg:col-span-2 lg:row-start-2">
            <Card>
              <CardContent className="grid items-center gap-6 xl:grid-cols-[17rem_minmax(0,1fr)] xl:gap-10">
                <StatsOverview />
                <Suspense fallback={<div className="h-16" />}>
                  <ProgressChart />
                </Suspense>
              </CardContent>
            </Card>
          </FocusModeFade>
          <FocusModeFade className="lg:col-start-2 lg:row-start-1">
            <CubePreviewCard />
          </FocusModeFade>
        </div>
      </SidebarInset>
      <Toaster theme={theme} position="bottom-right" />
    </SidebarProvider>
  )
}
