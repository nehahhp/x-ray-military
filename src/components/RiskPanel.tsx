import type { RiskScore } from '../types/financial'
import { getRiskColor } from '../utils/riskEngine'
import { Card, CardHeader } from './ui/Card'

interface RiskPanelProps {
  risk: RiskScore
}

export function RiskPanel({ risk }: RiskPanelProps) {
  return (
    <Card>
      <CardHeader
        title="Risk score breakdown"
        description="100 = strong readiness. Lower scores reflect cashflow stress or weak outlook."
      />

      <div className="flex items-center gap-4">
        <div
          className={`flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-2xl border-2 ${getRiskColor(risk.label)}`}
        >
          <span className="text-2xl font-bold">{risk.score}</span>
          <span className="text-[10px] font-semibold uppercase">/ 100</span>
        </div>
        <div>
          <p className="text-lg font-bold text-gray-900">{risk.label}</p>
          <p className="text-sm" style={{ color: 'var(--color-muted)' }}>
            Based on cashflow, expense ratio, net worth, and obligations.
          </p>
        </div>
      </div>

      <ul className="mt-4 space-y-2">
        {risk.factors.map((factor, i) => (
          <li
            key={i}
            className={`factor-pill ${
              factor.impact === 'negative'
                ? 'factor-pill--neg'
                : factor.impact === 'positive'
                  ? 'factor-pill--pos'
                  : 'bg-gray-50 text-gray-700'
            }`}
          >
            {factor.description}
            {factor.points !== 0 && (
              <span className="ml-1 font-semibold">
                ({factor.points > 0 ? '+' : ''}
                {factor.points})
              </span>
            )}
          </li>
        ))}
      </ul>
    </Card>
  )
}
