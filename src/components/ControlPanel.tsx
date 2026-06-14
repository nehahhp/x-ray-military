import { careerPaths, viewModeLabels } from '../data/careerPaths'
import type { CareerPath, MilitaryAssumptions, ScenarioState, ViewMode } from '../types/financial'
import { Card, CardHeader } from './ui/Card'

interface ControlPanelProps {
  scenario: ScenarioState
  onChange: (updates: Partial<ScenarioState>) => void
  onReset: () => void
}

export function ControlPanel({ scenario, onChange, onReset }: ControlPanelProps) {
  const handleCareerChange = (careerPath: CareerPath) => {
    const path = careerPaths[careerPath]
    onChange({
      careerPath,
      customStartIncome: path.startIncome,
      customBaseExpenses: path.baselineExpenses,
    })
  }

  const updateAssumption = (key: keyof MilitaryAssumptions, value: number) => {
    onChange({
      assumptions: { ...scenario.assumptions, [key]: value },
    })
  }

  return (
    <Card>
      <CardHeader
        title="Career & assumptions"
        description="Set your starting point. Military pay placeholders are illustrative, not official data."
        action={
          <button type="button" className="btn-secondary" onClick={onReset}>
            Reset
          </button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <label>
          <span className="input-label">Career path</span>
          <select
            value={scenario.careerPath}
            onChange={(e) => handleCareerChange(e.target.value as CareerPath)}
            className="input-field"
          >
            <option value="enlisted">Enlisted</option>
            <option value="officer">Officer</option>
          </select>
        </label>

        <label>
          <span className="input-label">Monthly income (age 18)</span>
          <input
            type="number"
            min={0}
            step={100}
            value={scenario.customStartIncome}
            onChange={(e) =>
              onChange({ customStartIncome: Math.max(0, Number(e.target.value) || 0) })
            }
            className="input-field"
          />
        </label>

        <label>
          <span className="input-label">Base expenses / mo</span>
          <input
            type="number"
            min={0}
            step={100}
            value={scenario.customBaseExpenses}
            onChange={(e) =>
              onChange({ customBaseExpenses: Math.max(0, Number(e.target.value) || 0) })
            }
            className="input-field"
          />
        </label>

        <label>
          <span className="input-label">Timeline view</span>
          <select
            value={scenario.viewMode}
            onChange={(e) => onChange({ viewMode: e.target.value as ViewMode })}
            className="input-field"
          >
            {Object.entries(viewModeLabels).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <details className="mt-5 rounded-xl border bg-gray-50" style={{ borderColor: 'var(--color-border)' }}>
        <summary className="cursor-pointer px-4 py-3.5 text-sm font-medium text-gray-800">
          Military readiness settings
          <span className="ml-2 text-xs font-normal" style={{ color: 'var(--color-muted)' }}>
            TSP · BAH · pension · emergency fund
          </span>
        </summary>
        <div className="grid gap-4 border-t p-4 sm:grid-cols-2 lg:grid-cols-4" style={{ borderColor: 'var(--color-border)' }}>
          <label>
            <span className="input-label">TSP contribution %</span>
            <input
              type="range"
              min={0}
              max={20}
              step={1}
              value={scenario.assumptions.tspContributionPercent}
              onChange={(e) =>
                updateAssumption('tspContributionPercent', Number(e.target.value))
              }
              className="w-full accent-blue-600"
            />
            <span className="text-xs" style={{ color: 'var(--color-muted)' }}>
              {scenario.assumptions.tspContributionPercent}% of personal income
            </span>
          </label>

          <label>
            <span className="input-label">Emergency fund target</span>
            <input
              type="number"
              min={0}
              step={500}
              value={scenario.assumptions.emergencyFundTarget}
              onChange={(e) =>
                updateAssumption('emergencyFundTarget', Math.max(0, Number(e.target.value) || 0))
              }
              className="input-field"
            />
          </label>

          <label>
            <span className="input-label">Housing allowance (BAH) / mo</span>
            <input
              type="number"
              min={0}
              step={100}
              value={scenario.assumptions.housingAllowance}
              onChange={(e) =>
                updateAssumption('housingAllowance', Math.max(0, Number(e.target.value) || 0))
              }
              className="input-field"
            />
          </label>

          <label>
            <span className="input-label">Retirement pension / mo (from age 42)</span>
            <input
              type="number"
              min={0}
              step={100}
              value={scenario.assumptions.retirementPensionMonthly}
              onChange={(e) =>
                updateAssumption(
                  'retirementPensionMonthly',
                  Math.max(0, Number(e.target.value) || 0),
                )
              }
              className="input-field"
            />
          </label>
        </div>
      </details>
    </Card>
  )
}
