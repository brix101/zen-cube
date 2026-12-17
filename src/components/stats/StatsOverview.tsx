import { useMemo } from 'react'
import { cn } from 'cn'
import {
  formatAverageResult,
  formatSolveTime,
  personalBestMs,
  sessionMeanMs,
  trimmedAverageOfLast,
} from '@/lib/wcaStats'
import { useCubeStore } from '@/stores/useCubeStore'

/** Session statistics, led by personal best and the current average of 5. */
export function StatsOverview() {
  const solves = useCubeStore((state) => state.solves)
  const stats = useMemo(() => {
    const best = personalBestMs(solves)
    return [
      {
        label: 'PB',
        value: typeof best === 'number' ? formatSolveTime(best) : formatAverageResult(best),
        isLead: true,
      },
      {
        label: 'Ao5',
        value: formatAverageResult(trimmedAverageOfLast(solves, 5)),
        isLead: true,
      },
      { label: 'Mean', value: formatAverageResult(sessionMeanMs(solves)) },
      { label: 'Ao12', value: formatAverageResult(trimmedAverageOfLast(solves, 12)) },
      { label: 'Ao100', value: formatAverageResult(trimmedAverageOfLast(solves, 100)) },
    ]
  }, [solves])

  return (
    <dl
      aria-label="Session statistics"
      className="grid grid-cols-6 gap-x-4 gap-y-5"
    >
      {stats.map(({ label, value, isLead }) => (
        <div key={label} className={isLead ? 'col-span-3' : 'col-span-2'}>
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd
            className={cn(
              'font-mono font-medium tabular-nums',
              isLead ? 'text-3xl' : 'text-base',
            )}
          >
            {value}
          </dd>
        </div>
      ))}
    </dl>
  )
}
