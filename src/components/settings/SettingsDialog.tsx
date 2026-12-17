import { useRef, type ChangeEvent } from 'react'
import { DownloadIcon, SettingsIcon, UploadIcon } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { toastOnSaveError } from '@/lib/saveErrorToast'
import { useCubeStore } from '@/stores/useCubeStore'
import { HOLD_DELAY_RANGE_MS, useSettingsStore } from '@/stores/useSettingsStore'

function downloadJsonFile(json: string, fileName: string) {
  const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  URL.revokeObjectURL(url)
}

async function exportSolvesToFile() {
  const isExported = await toastOnSaveError(
    useCubeStore
      .getState()
      .exportSolveData()
      .then((json) =>
        downloadJsonFile(
          json,
          `zen-cube-${new Date().toISOString().slice(0, 10)}.json`,
        ),
      ),
    'Could not export your solves',
  )
  if (isExported) toast.success('Solves exported')
}

async function importSolvesFromFile(event: ChangeEvent<HTMLInputElement>) {
  const input = event.currentTarget
  const file = input.files?.[0]
  if (!file) return
  const isImported = await toastOnSaveError(
    file.text().then(useCubeStore.getState().importSolveData),
    'Could not import this file',
  )
  if (isImported) toast.success('Solves imported')
  // Lets the same file be chosen again.
  input.value = ''
}

/** Timer preferences plus JSON export and import. */
export function SettingsDialog() {
  const settings = useSettingsStore()
  const importInputRef = useRef<HTMLInputElement>(null)

  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button variant="ghost" size="icon" className="pointer-coarse:size-10" />
        }
        aria-label="Settings"
        title="Settings"
      >
        <SettingsIcon />
      </DialogTrigger>
      <DialogContent className="gap-5 sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Settings</DialogTitle>
          <DialogDescription>Saved on this device</DialogDescription>
        </DialogHeader>

        <div className="flex items-center justify-between gap-4">
          <div className="grid gap-1">
            <Label htmlFor="inspection-switch">15 second inspection</Label>
            <p className="text-xs text-muted-foreground">
              Starting after 15s adds +2, after 17s is a DNF
            </p>
          </div>
          <Switch
            id="inspection-switch"
            checked={settings.isInspectionEnabled}
            onCheckedChange={(isInspectionEnabled) =>
              settings.updateSettings({ isInspectionEnabled })
            }
          />
        </div>

        <div className="grid gap-3">
          <div className="flex items-center justify-between text-sm">
            <span id="hold-delay-label" className="font-medium">
              Hold before start
            </span>
            <span className="font-mono text-muted-foreground tabular-nums">
              {settings.holdDelayMs} ms
            </span>
          </div>
          <Slider
            aria-labelledby="hold-delay-label"
            {...HOLD_DELAY_RANGE_MS}
            value={[settings.holdDelayMs]}
            onValueChange={(value) =>
              settings.updateSettings({
                holdDelayMs: typeof value === 'number' ? value : value[0],
              })
            }
          />
        </div>

        <div className="flex items-center justify-between gap-4">
          <Label htmlFor="visualizer-switch">Show scrambled cube</Label>
          <Switch
            id="visualizer-switch"
            checked={settings.isVisualizerOpen}
            onCheckedChange={(isVisualizerOpen) =>
              settings.updateSettings({ isVisualizerOpen })
            }
          />
        </div>

        <Separator />

        <div className="grid gap-3">
          <div className="grid gap-1">
            <h3 className="text-sm font-medium">Back up your solves</h3>
            <p className="text-xs text-muted-foreground">
              Importing merges with what is here. If a solve is in both, the
              latest edit is kept.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => void exportSolvesToFile()}>
              <DownloadIcon /> Export JSON
            </Button>
            <Button
              variant="outline"
              onClick={() => importInputRef.current?.click()}
            >
              <UploadIcon /> Import JSON
            </Button>
            <input
              ref={importInputRef}
              type="file"
              accept="application/json,.json"
              aria-label="Import solves file"
              className="hidden"
              onChange={(event) => void importSolvesFromFile(event)}
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
