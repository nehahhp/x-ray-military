import type { ScenarioComparison } from '../types/financial'
import { Card, CardHeader } from './ui/Card'

interface ScenarioComparisonPanelProps {
  comparison: ScenarioComparison | null
}

export function ScenarioComparisonPanel({ comparison }: ScenarioComparisonPanelProps) {
  if (!comparison) {
    return (
      <Card className="flex min-h-[200px] flex-col items-center justify-center border-dashed bg-gray-50 text-center">
        <p className="text-sm font-medium text-gray-700">Scenario comparison</p>
        <p className="mt-1 max-w-xs text-xs" style={{ color: 'var(--color-muted)' }}>
          Save at least two scenarios, then select them above to compare side-by-side.
        </p>
      </Card>
    )
  }

  const { scenarioA, scenarioB, metrics, healthier, riskA, riskB } = comparison

  const winnerLabel =
    healthier === 'tie'
      ? 'Scenarios are roughly even — review specifics below.'
      : healthier === 'a'
        ? `"${scenarioA.name}" appears healthier overall.`
        : `"${scenarioB.name}" appears healthier overall.`

  return (
    <Card>
      <CardHeader title="Comparison results" description={winnerLabel} />

      <div className="overflow-x-auto rounded-xl border" style={{ borderColor: 'var(--color-border)' }}>
        <table className="w-full min-w-[320px] text-sm">
          <thead>
            <tr className="border-b bg-gray-50 text-left text-xs uppercase tracking-wide" style={{ borderColor: 'var(--color-border)', color: 'var(--color-muted)' }}>
              <th className="px-4 py-3">Metric</th>
              <th className="px-4 py-3">{scenarioA.name}</th>
              <th className="px-4 py-3">{scenarioB.name}</th>
            </tr>
          </thead>
          <tbody>
            {metrics.map((m) => (
              <tr key={m.label} className="border-b" style={{ borderColor: '#f4f4f4' }}>
                <td className="px-4 py-2.5 font-medium text-gray-800">{m.label}</td>
                <td
                  className={`px-4 py-2.5 ${
                    m.winner === 'a' ? 'bg-emerald-50 font-semibold text-emerald-800' : ''
                  }`}
                >
                  {m.valueA}
                </td>
                <td
                  className={`px-4 py-2.5 ${
                    m.winner === 'b' ? 'bg-emerald-50 font-semibold text-emerald-800' : ''
                  }`}
                >
                  {m.valueB}
                </td>
              </tr>
            ))}
            <tr>
              <td className="px-4 py-2.5 font-medium text-gray-800">Risk label</td>
              <td className={`px-4 py-2.5 ${riskA.score >= riskB.score ? 'font-semibold' : ''}`}>
                {riskA.label}
              </td>
              <td className={`px-4 py-2.5 ${riskB.score >= riskA.score ? 'font-semibold' : ''}`}>
                {riskB.label}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </Card>
  )
}
