import {
  careerPaths,
  viewModeLabels,
  createDefaultAssumptions,
  getDefaultPensionStartAge,
  getDefaultServiceStartAge,
  POST_MILITARY_PLAN_LABELS,
  getPostMilitaryDefaultIncome,
} from '../data/careerPaths'
import { PENSION_DISCLAIMER } from '../data/constants'
import type {
  CareerPath,
  MilitaryAssumptions,
  PostMilitaryPlan,
  ScenarioState,
  ViewMode,
} from '../types/financial'
import { calculatePensionMonthly } from '../utils/incomeModel'
import { Card, CardHeader } from './ui/Card'
import { formatMoney } from '../utils/formatMoney'

interface ControlPanelProps {
  scenario: ScenarioState
  onChange: (updates: Partial<ScenarioState>) => void
  onReset: () => void
}

export function ControlPanel({ scenario, onChange, onReset }: ControlPanelProps) {
  const handleCareerChange = (careerPath: CareerPath) => {
    const path = careerPaths[careerPath]
    const assumptions = createDefaultAssumptions(careerPath)
    onChange({
      careerPath,
      customStartIncome: path.startIncome,
      customBaseExpenses: path.baselineExpenses,
      assumptions,
    })
  }

  const updateAssumption = <K extends keyof MilitaryAssumptions>(
    key: K,
    value: MilitaryAssumptions[K],
  ) => {
    onChange({
      assumptions: { ...scenario.assumptions, [key]: value },
    })
  }

  const activeAtRetirement =
    scenario.customStartIncome +
    (scenario.assumptions.militaryRetirementAge - scenario.assumptions.serviceStartAge) *
      careerPaths[scenario.careerPath].yearlyGrowthUntil35

  const estimatedPension = calculatePensionMonthly(
    Math.max(activeAtRetirement, scenario.customStartIncome),
    scenario.assumptions.pensionMonthlyOverride,
  )

  return (
    <Card>
      <CardHeader
        title="Career & assumptions"
        description="Illustrative military pay and benefits — not official DFAS or SSA data."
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
          <span className="input-label">Monthly active-duty income (start)</span>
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
          <span className="input-label">Base living expenses / mo</span>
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

      <details className="mt-5 rounded-xl border bg-gray-50" style={{ borderColor: 'var(--color-border)' }} open>
        <summary className="cursor-pointer px-4 py-3.5 text-sm font-medium text-gray-800">
          Military service & retirement
        </summary>
        <div className="grid gap-4 border-t p-4 sm:grid-cols-2 lg:grid-cols-3" style={{ borderColor: 'var(--color-border)' }}>
          <label>
            <span className="input-label">Service start age</span>
            <input
              type="number"
              min={17}
              max={40}
              value={scenario.assumptions.serviceStartAge}
              onChange={(e) => {
                const serviceStartAge = Number(e.target.value) || getDefaultServiceStartAge(scenario.careerPath)
                updateAssumption('serviceStartAge', serviceStartAge)
              }}
              className="input-field"
            />
          </label>

          <label>
            <span className="input-label">Military retirement age (pension starts)</span>
            <input
              type="number"
              min={35}
              max={70}
              value={scenario.assumptions.militaryRetirementAge}
              onChange={(e) =>
                updateAssumption('militaryRetirementAge', Number(e.target.value) || getDefaultPensionStartAge(scenario.careerPath))
              }
              className="input-field"
            />
          </label>

          <label>
            <span className="input-label">Custom Monthly Pension</span>
            <input
              type="number"
              min={0}
              step={100}
              placeholder="Auto estimate"
              value={scenario.assumptions.pensionMonthlyOverride || ''}
              onChange={(e) =>
                updateAssumption('pensionMonthlyOverride', Math.max(0, Number(e.target.value) || 0))
              }
              className="input-field"
            />
            <span className="mt-1 block text-xs leading-relaxed" style={{ color: 'var(--color-muted)' }}>
              Leave blank or enter 0 to use the app&apos;s automatic pension estimate. Enter your own
              monthly pension amount to override.
            </span>
          </label>

          <label className="sm:col-span-2 lg:col-span-3">
            <span className="input-label">After military retirement</span>
            <select
              value={scenario.assumptions.postMilitaryPlan}
              onChange={(e) => {
                const plan = e.target.value as PostMilitaryPlan
                onChange({
                  assumptions: {
                    ...scenario.assumptions,
                    postMilitaryPlan: plan,
                    postMilitaryIncome: getPostMilitaryDefaultIncome(plan),
                  },
                })
              }}
              className="input-field"
            >
              {Object.entries(POST_MILITARY_PLAN_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          {(scenario.assumptions.postMilitaryPlan === 'civilian_job' ||
            scenario.assumptions.postMilitaryPlan === 'part_time' ||
            scenario.assumptions.postMilitaryPlan === 'custom') && (
            <label>
              <span className="input-label">Post-military income / mo</span>
              <input
                type="number"
                min={0}
                step={100}
                value={scenario.assumptions.postMilitaryIncome}
                onChange={(e) =>
                  updateAssumption('postMilitaryIncome', Math.max(0, Number(e.target.value) || 0))
                }
                className="input-field"
              />
            </label>
          )}

          <p className="sm:col-span-2 lg:col-span-3 text-xs leading-relaxed" style={{ color: 'var(--color-muted)' }}>
            Military pension income (from age {scenario.assumptions.militaryRetirementAge}):{' '}
            <strong>{formatMoney(estimatedPension)}/mo</strong> — {PENSION_DISCLAIMER}
          </p>
        </div>
      </details>

      <details className="mt-4 rounded-xl border bg-gray-50" style={{ borderColor: 'var(--color-border)' }}>
        <summary className="cursor-pointer px-4 py-3.5 text-sm font-medium text-gray-800">
          TSP, senior benefits & housing
        </summary>
        <div className="grid gap-4 border-t p-4 sm:grid-cols-2 lg:grid-cols-4" style={{ borderColor: 'var(--color-border)' }}>
          <label>
            <span className="input-label">TSP contribution % (visible deduction)</span>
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
              {scenario.assumptions.tspContributionPercent}% of active-duty pay
            </span>
          </label>

          <label>
            <span className="input-label">Emergency Fund Target</span>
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
            <span className="mt-1 block text-xs leading-relaxed" style={{ color: 'var(--color-muted)' }}>
              Cash savings the app tries to build first before investing extra monthly cashflow. For
              example, a $10,000 target means surplus goes to cash until that amount is reached, then
              into investments.
            </span>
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
            <span className="input-label">Social Security start age</span>
            <input
              type="number"
              min={62}
              max={70}
              value={scenario.assumptions.socialSecurityStartAge}
              onChange={(e) =>
                updateAssumption('socialSecurityStartAge', Number(e.target.value) || 67)
              }
              className="input-field"
            />
          </label>

          <label>
            <span className="input-label">Social Security / mo (est.)</span>
            <input
              type="number"
              min={0}
              step={100}
              value={scenario.assumptions.socialSecurityMonthly}
              onChange={(e) =>
                updateAssumption('socialSecurityMonthly', Math.max(0, Number(e.target.value) || 0))
              }
              className="input-field"
            />
          </label>

          <label>
            <span className="input-label">Medicare start age</span>
            <input
              type="number"
              min={60}
              max={70}
              value={scenario.assumptions.medicareStartAge}
              onChange={(e) =>
                updateAssumption('medicareStartAge', Number(e.target.value) || 65)
              }
              className="input-field"
            />
          </label>

          <label>
            <span className="input-label">Medicare premium / mo (est.)</span>
            <input
              type="number"
              min={0}
              step={25}
              value={scenario.assumptions.medicarePremiumMonthly}
              onChange={(e) =>
                updateAssumption('medicarePremiumMonthly', Math.max(0, Number(e.target.value) || 0))
              }
              className="input-field"
            />
          </label>
        </div>
      </details>
    </Card>
  )
}
