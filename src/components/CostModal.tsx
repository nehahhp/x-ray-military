import { useState } from 'react'
import { choiceDefinitions } from '../data/choices'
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
  const [spouseIncome, setSpouseIncome] = useState(0)

  const confirm = (monthlyCost: number, costLabel: string) => {
    onConfirm({
      type,
      label: data.label,
      icon: data.icon,
      age,
      monthlyCost,
      costLabel,
      spouseIncome: type === 'marriage' ? spouseIncome : undefined,
      durationYears,
    })
    onClose()
  }

  const durationText = durationYears
    ? ` This cost lasts ${data.durationLabel}.`
    : ' This cost continues until removed or changed by another choice.'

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
            At age {age}. Choose monthly cost.{durationText}
          </p>
        </div>

        <div className="space-y-4 p-6">
          {type === 'marriage' && (
            <div className="rounded-xl bg-blue-50 p-4 ring-1 ring-blue-100">
              <p className="text-sm font-semibold text-gray-900">Optional spouse income / mo</p>
              <p className="mt-0.5 text-xs" style={{ color: 'var(--color-muted)' }}>
                Added from marriage age until divorce.
              </p>
              <input
                type="number"
                min={0}
                step={100}
                value={spouseIncome || ''}
                onChange={(e) => setSpouseIncome(Math.max(0, Number(e.target.value) || 0))}
                placeholder="e.g. 3000"
                className="input-field mt-2"
              />
            </div>
          )}

          <div className="space-y-2">
            {data.presets.map((preset) => (
              <button
                key={preset.name}
                type="button"
                onClick={() => confirm(preset.monthlyCost, preset.name)}
                className="flex w-full items-center justify-between rounded-xl border bg-gray-50 px-4 py-3.5 text-left transition-colors hover:border-blue-300 hover:bg-white"
                style={{ borderColor: 'var(--color-border)' }}
              >
                <div>
                  <p className="text-sm font-semibold text-gray-900">{preset.name}</p>
                  <p className="text-xs" style={{ color: 'var(--color-muted)' }}>
                    {preset.description}
                  </p>
                </div>
                <span className="text-sm font-bold text-blue-600">
                  {formatMoney(preset.monthlyCost)}/mo
                </span>
              </button>
            ))}
          </div>

          <form
            className="border-t pt-4"
            style={{ borderColor: 'var(--color-border)' }}
            onSubmit={(e) => {
              e.preventDefault()
              const cost = Number(
                (e.currentTarget.elements.namedItem('customCost') as HTMLInputElement).value,
              )
              if (cost >= 0) confirm(cost, 'Custom')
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
        </div>

        <div className="border-t px-6 py-4" style={{ borderColor: 'var(--color-border)' }}>
          <button type="button" onClick={onClose} className="btn-secondary w-full">
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}
