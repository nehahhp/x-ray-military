import { useMemo, useState } from 'react'
import {
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { ChoiceType, FinancialProjection, LifeChoice } from '../types/financial'
import { START_AGE } from '../data/careerPaths'
import { formatMoney, formatChartAxis, pickChartScale, getViewEndAge } from '../utils/financialModel'
import { Card, CardHeader } from './ui/Card'

interface TimelineChartProps {
  projection: FinancialProjection
  choices: LifeChoice[]
  viewMode: import('../types/financial').ViewMode
  onDropChoice: (type: ChoiceType, age: number) => void
  onMoveChoice: (id: string, age: number) => void
}

export function TimelineChart({
  projection,
  choices,
  viewMode,
  onDropChoice,
  onMoveChoice,
}: TimelineChartProps) {
  const [movingId, setMovingId] = useState<string | null>(null)
  const endAge = getViewEndAge(viewMode)

  const chartData = useMemo(
    () =>
      projection.rows.map((row) => ({
        age: row.age,
        Income: row.income,
        'Base expenses': row.baselineExpenses,
        'After choices': row.afterChoiceExpenses,
        'Net cash': row.netCash,
        'Net worth': row.projectedNetWorth,
      })),
    [projection.rows],
  )

  const visibleChoices = choices.filter((c) => c.age <= endAge)

  const maxCash = Math.max(...chartData.flatMap((d) => [d.Income, d['After choices'], d['Net cash'], 0]))
  const maxWorth = Math.max(...chartData.map((d) => d['Net worth']), 0)
  const cashScale = pickChartScale(maxCash)
  const worthScale = pickChartScale(maxWorth)

  const ageFromEvent = (clientX: number, rect: DOMRect): number => {
    const pct = (clientX - rect.left) / rect.width
    const age = START_AGE + pct * (endAge - START_AGE)
    return Math.max(START_AGE, Math.min(endAge, Math.round(age)))
  }

  return (
    <Card>
      <CardHeader
        title="Cashflow timeline"
        description="Drop choices on the chart. Drag icons to change age. Net worth assumes 8% annual growth on savings."
        action={
          projection.firstNegativeAge !== null ? (
            <span className="alert-banner alert-banner--warn">
              Negative from age {projection.firstNegativeAge}
            </span>
          ) : undefined
        }
      />

      <div
        className="relative h-[300px] w-full sm:h-[380px]"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          const type = e.dataTransfer.getData('choiceType') as ChoiceType
          if (!type) return
          const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
          onDropChoice(type, ageFromEvent(e.clientX, rect))
        }}
      >
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 28, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" vertical={false} />
            <XAxis
              dataKey="age"
              type="number"
              domain={[START_AGE, endAge]}
              tickCount={Math.min(endAge - START_AGE + 1, 8)}
              tick={{ fontSize: 11, fill: '#525252' }}
              axisLine={{ stroke: '#e0e0e0' }}
            />
            <YAxis
              yAxisId="cash"
              tickFormatter={(v) => formatChartAxis(Number(v), cashScale)}
              width={52}
              tick={{ fontSize: 11, fill: '#525252' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              yAxisId="worth"
              orientation="right"
              tickFormatter={(v) => formatChartAxis(Number(v), worthScale)}
              width={52}
              tick={{ fontSize: 11, fill: '#6929c4' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              formatter={(value, name) => [formatMoney(Number(value ?? 0)), String(name)]}
              labelFormatter={(age) => `Age ${age}`}
              contentStyle={{
                borderRadius: 8,
                border: '1px solid #e0e0e0',
                fontSize: 12,
                boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
              }}
            />
            <Legend wrapperStyle={{ fontSize: 12, paddingTop: 12 }} iconType="line" />
            <Line yAxisId="cash" type="monotone" dataKey="Income" stroke="#24a148" strokeWidth={2} dot={false} />
            <Line yAxisId="cash" type="monotone" dataKey="Base expenses" stroke="#8d8d8d" strokeWidth={2} dot={false} />
            <Line yAxisId="cash" type="monotone" dataKey="After choices" stroke="#ff832b" strokeWidth={2} dot={false} />
            <Line yAxisId="cash" type="monotone" dataKey="Net cash" stroke="#0f62fe" strokeWidth={2.5} dot={false} />
            <Line
              yAxisId="worth"
              type="monotone"
              dataKey="Net worth"
              stroke="#6929c4"
              strokeWidth={2}
              strokeDasharray="6 4"
              dot={false}
            />
          </ComposedChart>
        </ResponsiveContainer>

        <div className="pointer-events-none absolute inset-0 top-6">
          {visibleChoices.map((choice) => {
            const pct = (choice.age - START_AGE) / (endAge - START_AGE)
            return (
              <button
                key={choice.id}
                type="button"
                title={`${choice.label} at age ${choice.age}`}
                className="pointer-events-auto absolute -translate-x-1/2 cursor-grab rounded-lg bg-white/90 px-1 shadow-sm ring-1 ring-gray-200 active:cursor-grabbing"
                style={{ left: `${pct * 100}%`, top: 0 }}
                draggable
                onDragStart={() => setMovingId(choice.id)}
                onDragEnd={(e) => {
                  const chartEl = e.currentTarget.parentElement?.parentElement
                  if (!chartEl || !movingId) return
                  const rect = chartEl.getBoundingClientRect()
                  onMoveChoice(movingId, ageFromEvent(e.clientX, rect))
                  setMovingId(null)
                }}
              >
                <span className="text-lg">{choice.icon}</span>
                <span className="block text-center text-[10px] font-semibold text-gray-600">
                  {choice.age}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </Card>
  )
}
