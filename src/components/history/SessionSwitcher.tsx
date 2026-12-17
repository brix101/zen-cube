import { useState, type FormEvent } from 'react'
import { ChevronsUpDownIcon, PencilIcon, PlusIcon, Trash2Icon } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toastOnSaveError } from '@/lib/saveErrorToast'
import { useCubeStore } from '@/stores/useCubeStore'

type SessionNameTask = 'create' | 'rename'

function SessionNameForm({
  task,
  initialName,
  onSubmit,
}: {
  task: SessionNameTask
  initialName: string
  onSubmit: (name: string) => void
}) {
  const [name, setName] = useState(initialName)
  const trimmedName = name.trim()
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (trimmedName) onSubmit(trimmedName)
  }
  return (
    <form onSubmit={submit} className="grid gap-4">
      <DialogHeader>
        <DialogTitle>
          {task === 'create' ? 'New session' : 'Rename session'}
        </DialogTitle>
      </DialogHeader>
      <div className="grid gap-2">
        <Label htmlFor="session-name">Name</Label>
        <Input
          id="session-name"
          autoFocus
          value={name}
          maxLength={60}
          onChange={(event) => setName(event.target.value)}
        />
      </div>
      <DialogFooter>
        <Button type="submit" disabled={!trimmedName}>
          {task === 'create' ? 'Create session' : 'Save name'}
        </Button>
      </DialogFooter>
    </form>
  )
}

/** Menu to switch, create, rename and delete sessions. */
export function SessionSwitcher() {
  const sessions = useCubeStore((state) => state.sessions)
  const activeSessionId = useCubeStore((state) => state.activeSessionId)
  const [nameTask, setNameTask] = useState<SessionNameTask | null>(null)
  const activeSession = sessions.find(({ id }) => id === activeSessionId)

  const submitName = async (name: string) => {
    const { createSession, renameSession } = useCubeStore.getState()
    const isSaved =
      nameTask === 'create'
        ? await toastOnSaveError(
            createSession(name),
            'Could not create the session',
          )
        : activeSession &&
          (await toastOnSaveError(
            renameSession(activeSession.id, name),
            'Could not rename the session',
          ))
    if (isSaved) setNameTask(null)
  }

  const deleteActiveSession = async () => {
    if (!activeSession) return
    const { deleteSession, restoreSession } = useCubeStore.getState()
    const isDeleted = await toastOnSaveError(
      deleteSession(activeSession.id),
      'Could not delete the session',
    )
    if (!isDeleted) return
    toast(`Deleted ${activeSession.name}`, {
      action: {
        label: 'Undo',
        onClick: () =>
          void toastOnSaveError(
            restoreSession(activeSession),
            'Could not restore the session',
          ),
      },
    })
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="outline" className="w-full justify-between" />}
          aria-label={`Session: ${activeSession?.name ?? 'loading'}`}
        >
          <span className="truncate">{activeSession?.name ?? '…'}</span>
          <ChevronsUpDownIcon className="text-muted-foreground" />
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuRadioGroup
            value={activeSessionId}
            onValueChange={(id: string) =>
              void toastOnSaveError(
                useCubeStore.getState().selectSession(id),
                'Could not open the session',
              )
            }
          >
            {sessions.map((session) => (
              <DropdownMenuRadioItem key={session.id} value={session.id} closeOnClick>
                <span className="truncate">{session.name}</span>
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setNameTask('create')}>
            <PlusIcon /> New session
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setNameTask('rename')}>
            <PencilIcon /> Rename
          </DropdownMenuItem>
          <DropdownMenuItem variant="destructive" onClick={deleteActiveSession}>
            <Trash2Icon /> Delete session
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog
        open={nameTask !== null}
        onOpenChange={(isOpen) => !isOpen && setNameTask(null)}
      >
        <DialogContent>
          {nameTask && (
            <SessionNameForm
              task={nameTask}
              initialName={
                nameTask === 'rename'
                  ? (activeSession?.name ?? '')
                  : `Session ${sessions.length + 1}`
              }
              onSubmit={(name) => void submitName(name)}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
