import type { ComponentProps } from 'react'
import { cn } from 'cn'
import { useCubeStore } from '@/stores/useCubeStore'

/** True while a solve is running and everything except the timer should be hidden. */
export function useIsFocusMode() {
  return useCubeStore((state) => state.timerStatus === 'RUNNING')
}

export const focusModeFadeClass = (isFocusMode: boolean) =>
  cn(
    'transition-opacity duration-300 motion-reduce:transition-none',
    isFocusMode && 'opacity-0',
  )

/** Fades its content out, and makes it inert, while a solve is running. */
export function FocusModeFade({ className, ...props }: ComponentProps<'div'>) {
  const isFocusMode = useIsFocusMode()
  return (
    <div
      inert={isFocusMode}
      className={cn(focusModeFadeClass(isFocusMode), className)}
      {...props}
    />
  )
}
