import { useState, type FormEvent } from 'react'
import { choiceDefinitions, isIncomeOnlyChoice } from '../data/choices'
import type { ChoiceType, LifeChoice } from '../types/financial'
import { formatMoney, getChoiceDurationYears } from '../utils/financialModel'

interface CostModalProps {
  type: ChoiceType
  age: number
  onConfirm: (choice: Omit<LifeChoice, 'id'>) => void
  onClose: () => void
}

export function CostModal({ type, age, onConfirm, onClose }: CostModalProps) {
  const data = choiceDefinitions[type]
  const durationYears = getChoiceDurationYears(type)
  const incomeOnly = isIncomeOnlyChoice(type)

  const [spouseIncome, setSpouseIncome] = useState('')
  const [emergencyCost, setEmergencyCost] = useState('')
  const [emergencyMonths, setEmergencyMonths] = useState('6')

  const confirmChoice = (partial: Omit<LifeChoice, 'id' | 'type' | 'label' | 'icon' | 'age'>) => {
    onConfirm({
      type,
      label: data.label,
      icon: data.icon,
      age,
      ...partial,
    })
    onClose()
  }

  if (type === 'emergency') {
    const handleEmergencySubmit = (e: FormEvent) => {
      e.preventDefault()
      const cost = Number(emergencyCost)
      const months = Math.max(1, Math.round(Number(emergencyMonths) || 1))
      if (cost <= 0) return
      confirmChoice({
        monthlyCost: cost,
        costLabel: 'Custom emergency',
        durationMonths: months,
      })
    }

    return (
      <ModalShell data={data} age={age} onClose={onClose}>
        <form className="space-y-4" onSubmit={handleEmergencySubmit}>
          <label>
            <span className="input-label">Emergency cost per month</span>
            <input
              type="number"
              min={1}
              step={50}
              required
              value={emergencyCost}
              onChange={(e) => setEmergencyCost(e.target.value)}
              placeholder="e.g. 500"
              className="input-field mt-1"
            />
          </label>
          <label>
            <span className="input-label">Duration (months)</span>
            <input
              type="number"
              min={1}
              max={120}
              required
              value={emergencyMonths}
              onChange={(e) => setEmergencyMonths(e.target.value)}
              placeholder="e.g. 6"
              className="input-field mt-1"
            />
          </label>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--color-muted)' }}>
            Example: $500/month for 6 months adds a temporary expense on your timeline.
          </p>
          <button type="submit" className="btn-primary w-full">
            Add emergency
          </button>
        </form>
      </ModalShell>
    )
  }

  if (type === 'spouse_starts_work') {
    const handleStartSubmit = (e: FormEvent) => {
      e.preventDefault()
      const income = Number(spouseIncome)
      if (income <= 0) return
      confirmChoice({
        monthlyCost: 0,
        costLabel: 'Starts work',
        spouseIncome: income,
      })
    }

    return (
      <ModalShell
        data={data}
        age={age}
        onClose={onClose}
        subtitle="Enter monthly spouse income. This adds income from this age onward."
      >
        <form className="space-y-4" onSubmit={handleStartSubmit}>
          <label>
            <span className="input-label">Monthly spouse income</span>
            <input
              type="number"
              min={1}
              step={100}
              required
              value={spouseIncome}
              onChange={(e) => setSpouseIncome(e.target.value)}
              placeholder="e.g. 3000"
              className="input-field mt-1"
            />
          </label>
          <button type="submit" className="btn-primary w-full">
            Add spouse income
          </button>
        </form>
      </ModalShell>
    )
  }

  if (type === 'spouse_stops_work') {
    return (
      <ModalShell
        data={data}
        age={age}
        onClose={onClose}
        subtitle="Spouse income ends at this age on the timeline."
      >
        <button
          type="button"
          className="btn-primary w-full"
          onClick={() =>
            confirmChoice({
              monthlyCost: 0,
              costLabel: 'Stops work',
              spouseIncome: 0,
            })
          }
        >
          Confirm — spouse stops working
        </button>
      </ModalShell>
    )
  }

  const durationText = durationYears
    ? ` This lasts ${data.durationLabel}.`
    : incomeOnly
      ? ' This updates income on the timeline.'
      : ' This cost continues until removed or changed.'

  return (
    <ModalShell data={data} age={age} onClose={onClose} subtitle={`At age ${age}.${durationText}`}>
      <div className="space-y-4">
        {type === 'marriage' && (
          <div className="rounded-xl bg-blue-50 p-4 ring-1 ring-blue-100">
            <p className="text-sm font-semibold text-gray-900">Optional spouse income / mo</p>
            <input
              type="number"
              min={0}
              step={100}
              value={spouseIncome}
              onChange={(e) => setSpouseIncome(e.target.value)}
              placeholder="e.g. 3000"
              className="input-field mt-2"
            />
          </div>
        )}

        {data.presets.length > 0 && (
          <div className="space-y-2">
            {data.presets.map((preset) => (
              <button
                key={preset.name}
                type="button"
                onClick={() =>
                  confirmChoice({
                    monthlyCost: preset.monthlyCost,
                    costLabel: preset.name,
                    spouseIncome:
                      type === 'marriage'
                        ? Number(spouseIncome) || undefined
                        : preset.spouseIncome,
                    durationYears,
                    survivorBenefitMonthly: preset.survivorBenefitMonthly,
                  })
                }
                className="flex w-full items-center justify-between rounded-xl border bg-gray-50 px-4 py-3.5 text-left transition-colors hover:border-blue-300 hover:bg-white"
                style={{ borderColor: 'var(--color-border)' }}
              >
                <div>
                  <p className="text-sm font-semibold text-gray-900">{preset.name}</p>
                  <p className="text-xs" style={{ color: 'var(--color-muted)' }}>
                    {preset.description}
                  </p>
                </div>
                {!incomeOnly && (
                  <span className="text-sm font-bold text-blue-600">
                    {formatMoney(preset.monthlyCost)}/mo
                  </span>
                )}
              </button>
            ))}
          </div>
        )}

        {!incomeOnly && (
          <form
            className="border-t pt-4"
            style={{ borderColor: 'var(--color-border)' }}
            onSubmit={(e) => {
              e.preventDefault()
              const cost = Number(
                (e.currentTarget.elements.namedItem('customCost') as HTMLInputElement).value,
              )
              if (cost >= 0) {
                confirmChoice({
                  monthlyCost: cost,
                  costLabel: 'Custom',
                  durationYears,
                })
              }
            }}
          >
            <p className="text-sm font-semibold text-gray-900">Custom monthly cost</p>
            <div className="mt-2 flex gap-2">
              <input
                name="customCost"
                type="number"
                min={0}
                placeholder="Enter amount"
                className="input-field flex-1"
              />
              <button type="submit" className="btn-primary shrink-0">
                Use
              </button>
            </div>
          </form>
        )}
      </div>
    </ModalShell>
  )
}

function ModalShell({
  data,
  age,
  onClose,
  subtitle,
  children,
}: {
  data: { label: string; icon: string }
  age: number
  onClose: () => void
  subtitle?: string
  children: React.ReactNode
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 sm:items-center"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="border-b px-6 py-5" style={{ borderColor: 'var(--color-border)' }}>
          <h2 className="text-xl font-semibold text-gray-900">
            {data.icon} {data.label}
          </h2>
          <p className="mt-1 text-sm" style={{ color: 'var(--color-muted)' }}>
            {subtitle ?? `At age ${age}.`}
          </p>
        </div>

        <div className="p-6">{children}</div>

        <div className="border-t px-6 py-4" style={{ borderColor: 'var(--color-border)' }}>
          <button type="button" onClick={onClose} className="btn-secondary w-full">
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
