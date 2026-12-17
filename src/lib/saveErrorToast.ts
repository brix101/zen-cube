import { toast } from 'sonner'

/** Shows an error toast if saving fails. Returns whether it succeeded. */
export async function toastOnSaveError(
  save: Promise<unknown>,
  failureTitle: string,
): Promise<boolean> {
  try {
    await save
    return true
  } catch (error) {
    toast.error(failureTitle, {
      description: error instanceof Error ? error.message : String(error),
    })
    return false
  }
}
