import type { ScenarioState } from '../types/financial'
import { getCashflowBreakdown } from '../utils/financialModel'
import { formatMoney } from '../utils/formatMoney'
import { Card, CardHeader } from './ui/Card'

interface CashflowBreakdownProps {
  scenario: ScenarioState
  age?: number
}

export function CashflowBreakdown({ scenario, age = 18 }: CashflowBreakdownProps) {
  const lines = getCashflowBreakdown(scenario, age)

  return (
    <Card>
      <CardHeader
        title={`Monthly cashflow breakdown (age ${age})`}
        description="Income minus visible deductions and expenses = net cash. TSP is shown separately so nothing is hidden."
      />
      <ul className="space-y-2">
        {lines.map((line, i) => (
          <li
            key={`${line.label}-${i}`}
            className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm ${
              line.type === 'total'
                ? 'bg-gray-900 font-semibold text-white'
                : line.type === 'deduction'
                  ? 'bg-amber-50 text-amber-900'
                  : line.type === 'expense'
                    ? 'bg-red-50 text-red-900'
                    : 'bg-emerald-50 text-emerald-900'
            }`}
          >
            <span>{line.label}</span>
            <span className="font-medium">
              {line.amount < 0 ? '−' : ''}
              {formatMoney(Math.abs(line.amount))}
            </span>
          </li>
        ))}
      </ul>
      {scenario.assumptions.tspContributionPercent > 0 && age < scenario.assumptions.militaryRetirementAge && (
        <p className="mt-3 text-xs" style={{ color: 'var(--color-muted)' }}>
          At age {age} with ${scenario.customStartIncome.toLocaleString()} active-duty income and{' '}
          {scenario.assumptions.tspContributionPercent}% TSP,{' '}
          {formatMoney((scenario.customStartIncome * scenario.assumptions.tspContributionPercent) / 100)}{' '}
          is deducted before expenses — that is why net cash may be lower than income minus base
          expenses alone.
        </p>
      )}
    </Card>
  )
}
