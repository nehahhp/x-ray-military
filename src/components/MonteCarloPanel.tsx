import type { MonteCarloResult } from '../types/financial'
import { formatCompactMoney } from '../utils/formatMoney'
import { Card, CardHeader } from './ui/Card'

interface MonteCarloPanelProps {
  monteCarlo: MonteCarloResult
}

export function MonteCarloPanel({ monteCarlo }: MonteCarloPanelProps) {
  return (
    <Card>
      <CardHeader
        title={`Projected net worth range by age ${monteCarlo.endAge}`}
        description="500 simulations with ~8% average return and ~15% volatility. Shows a likely range, not a guaranteed outcome."
      />
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border bg-gray-50 p-4" style={{ borderColor: 'var(--color-border)' }}>
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Conservative</p>
          <p className="mt-1 text-xl font-bold text-gray-800">
            {formatCompactMoney(monteCarlo.conservative)}
          </p>
          <p className="text-xs text-gray-500">10th percentile</p>
        </div>
        <div className="rounded-xl border-2 border-blue-200 bg-blue-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">Expected</p>
          <p className="mt-1 text-xl font-bold text-blue-900">
            {formatCompactMoney(monteCarlo.expected)}
          </p>
          <p className="text-xs text-blue-600">50th percentile (median)</p>
        </div>
        <div className="rounded-xl border bg-gray-50 p-4" style={{ borderColor: 'var(--color-border)' }}>
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Optimistic</p>
          <p className="mt-1 text-xl font-bold text-emerald-700">
            {formatCompactMoney(monteCarlo.optimistic)}
          </p>
          <p className="text-xs text-gray-500">90th percentile</p>
        </div>
      </div>
    </Card>
  )
}
