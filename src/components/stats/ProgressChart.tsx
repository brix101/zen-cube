import { useMemo } from 'react'
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts'
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/components/ui/chart'
import {
  effectiveSolveTimeMs,
  formatAverageResult,
  formatSolveTime,
  trimmedAverageOfLast,
} from '@/lib/wcaStats'
import { useCubeStore } from '@/stores/useCubeStore'

const MAX_CHARTED_SOLVES = 100

const PROGRESS_CHART_CONFIG = {
  single: { label: 'Single', color: 'var(--chart-2)' },
  ao5: { label: 'Ao5', color: 'var(--chart-1)' },
} satisfies ChartConfig

const formatAxisSeconds = (ms: number) =>
  ms >= 60_000 ? formatSolveTime(ms).slice(0, -3) : `${ms / 1000}s`

/** Line chart of recent solve times with their rolling average of 5. DNFs are gaps. */
export default function ProgressChart() {
  const solves = useCubeStore((state) => state.solves)
  const points = useMemo(() => {
    const firstIndex = Math.max(0, solves.length - MAX_CHARTED_SOLVES)
    return solves.slice(firstIndex).map((solve, i) => {
      const index = firstIndex + i
      const single = effectiveSolveTimeMs(solve)
      const ao5 = trimmedAverageOfLast(
        solves.slice(Math.max(0, index - 4), index + 1),
        5,
      )
      return {
        solveNumber: index + 1,
        single: Number.isFinite(single) ? single : null,
        ao5: typeof ao5 === 'number' ? ao5 : null,
      }
    })
  }, [solves])

  if (points.length < 2) {
    return (
      <p className="flex h-16 items-center justify-center text-sm text-muted-foreground">
        Finish two solves to see your progress
      </p>
    )
  }

  return (
    <ChartContainer config={PROGRESS_CHART_CONFIG} className="aspect-auto h-40 w-full [&_.recharts-cartesian-axis-tick_text]:font-mono">
      <LineChart data={points} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
        <CartesianGrid vertical={false} />
        <XAxis
          dataKey="solveNumber"
          tickLine={false}
          axisLine={false}
          minTickGap={32}
        />
        <YAxis
          width={40}
          tickLine={false}
          axisLine={false}
          domain={['auto', 'auto']}
          tickCount={4}
          tickFormatter={formatAxisSeconds}
        />
        <ChartTooltip
          content={
            <ChartTooltipContent
              labelFormatter={(_, payload) =>
                `Solve ${payload[0]?.payload.solveNumber}`
              }
              formatter={(value, name) => (
                <>
                  <span
                    className="h-0.5 w-3 self-center"
                    style={{ background: `var(--color-${name})` }}
                  />
                  <span className="font-mono font-medium tabular-nums">
                    {name === 'ao5'
                      ? formatAverageResult(Number(value))
                      : formatSolveTime(Number(value))}
                  </span>
                  <span className="text-muted-foreground">
                    {name === 'ao5' ? 'Ao5' : 'Single'}
                  </span>
                </>
              )}
            />
          }
        />
        <ChartLegend
          verticalAlign="top"
          content={<ChartLegendContent className="justify-end" />}
        />
        <Line
          dataKey="single"
          stroke="var(--color-single)"
          strokeWidth={1.5}
          dot={{ r: 2, fill: 'var(--color-single)', strokeWidth: 0 }}
          activeDot={{ r: 4 }}
          isAnimationActive={false}
        />
        <Line
          dataKey="ao5"
          stroke="var(--color-ao5)"
          strokeWidth={2}
          strokeLinecap="round"
          dot={false}
          activeDot={{ r: 4 }}
          isAnimationActive={false}
        />
      </LineChart>
    </ChartContainer>
  )
}
