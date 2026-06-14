import type { LifeChoice } from '../types/financial'
import { formatMoney, formatChoiceDuration, getChoiceEndAge, getViewEndAge } from '../utils/financialModel'
import { isIncomeOnlyChoice } from '../data/choices'
import { Card, CardHeader } from './ui/Card'

interface ChoicesListProps {
  choices: LifeChoice[]
  viewMode: import('../types/financial').ViewMode
  graphStartAge: number
  onRemove: (id: string) => void
}

export function ChoicesList({ choices, viewMode, graphStartAge, onRemove }: ChoicesListProps) {
  const endAge = getViewEndAge(viewMode, graphStartAge)
  const sorted = [...choices].sort((a, b) => a.age - b.age)

  return (
    <Card>
      <CardHeader
        title="Choices added"
        description={choices.length === 0 ? 'Drag events onto the timeline to begin.' : `${choices.length} event${choices.length === 1 ? '' : 's'} in scenario`}
      />

      {choices.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-gray-50 py-8 text-center text-sm" style={{ borderColor: 'var(--color-border)', color: 'var(--color-muted)' }}>
          No choices yet
        </div>
      ) : (
        <ul className="space-y-3">
          {sorted.map((choice) => {
            const endChoiceAge = getChoiceEndAge(choice)
            const incomeOnly = isIncomeOnlyChoice(choice.type)
            const outsideView = choice.age > endAge

            return (
              <li
                key={choice.id}
                className="rounded-xl border bg-gray-50 p-3"
                style={{ borderColor: 'var(--color-border)' }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-900">
                      <span className="mr-1">{choice.icon}</span>
                      {choice.label}
                      <span className="font-normal" style={{ color: 'var(--color-muted)' }}>
                        {' '}
                        · age {choice.age}
                      </span>
                      {outsideView && (
                        <span className="ml-1 text-xs font-normal text-gray-400">(outside view)</span>
                      )}
                    </p>
                    {!incomeOnly && choice.monthlyCost > 0 && (
                      <p className="mt-0.5 text-xs" style={{ color: 'var(--color-muted)' }}>
                        {choice.costLabel}: −{formatMoney(choice.monthlyCost)}/mo
                      </p>
                    )}
                    {endChoiceAge ? (
                      <p className="text-xs text-gray-500">
                        {formatChoiceDuration(choice)} — ends age {endChoiceAge}
                      </p>
                    ) : incomeOnly ? (
                      <p className="text-xs text-gray-500">Income change from this age</p>
                    ) : (
                      <p className="text-xs text-gray-500">Ongoing</p>
                    )}
                    {choice.spouseIncome ? (
                      <p className="text-xs font-medium text-emerald-700">
                        Spouse: +{formatMoney(choice.spouseIncome)}/mo
                      </p>
                    ) : null}
                    {choice.type === 'spouse_stops_work' && (
                      <p className="text-xs font-medium text-amber-700">Spouse income ends here</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemove(choice.id)}
                    className="shrink-0 text-xs font-medium text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}
