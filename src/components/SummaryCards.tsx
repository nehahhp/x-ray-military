import type { FinancialProjection } from '../types/financial'
import { formatMoney, formatCompactMoney } from '../utils/formatMoney'
import { Card, CardHeader } from './ui/Card'

interface SummaryCardsProps {
  projection: FinancialProjection
  baseExpenses: number
  startIncome: number
}

export function SummaryCards({ projection, baseExpenses, startIncome }: SummaryCardsProps) {
  const final = projection.rows[projection.rows.length - 1]
  if (!final) return null

  const cards = [
    { label: 'Income at age 18', value: formatMoney(startIncome) },
    { label: 'Base expenses / mo', value: formatMoney(baseExpenses) },
    {
      label: `Choice expenses at age ${projection.endAge}`,
      value: formatMoney(final.choiceExpenses),
    },
    {
      label: `Net cash at age ${projection.endAge}`,
      value: formatMoney(final.netCash),
      tone: final.netCash < 0 ? 'neg' : final.netCash > 0 ? 'pos' : undefined,
    },
    {
      label: `Projected net worth at age ${projection.endAge}`,
      value: formatCompactMoney(final.projectedNetWorth),
      tone:
        final.projectedNetWorth < 0 ? 'neg' : final.projectedNetWorth > 0 ? 'pos' : undefined,
    },
    { label: 'Lifetime income', value: formatCompactMoney(final.lifetimeIncome) },
    { label: 'Lifetime expenses', value: formatCompactMoney(final.lifetimeExpenses) },
  ]

  return (
    <Card>
      <CardHeader title="Key metrics" description="Snapshot at end of current view" />
      <div className="metric-grid">
        {cards.map((card) => (
          <div key={card.label} className="metric-tile">
            <p className="metric-tile-label">{card.label}</p>
            <p
              className={`metric-tile-value ${
                card.tone === 'neg'
                  ? 'text-red-600'
                  : card.tone === 'pos'
                    ? 'text-emerald-600'
                    : ''
              }`}
            >
              {card.value}
            </p>
          </div>
        ))}
      </div>
    </Card>
  )
}
