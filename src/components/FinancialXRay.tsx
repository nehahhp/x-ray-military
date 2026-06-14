import type { XRaySummary } from '../types/financial'
import { getRiskColor } from '../utils/riskEngine'

interface FinancialXRayProps {
  xray: XRaySummary
}

export function FinancialXRay({ xray }: FinancialXRayProps) {
  return (
    <section className="xray-panel">
      <div className="border-b border-white/10 px-5 py-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xl">🔬</span>
          <h2 className="text-lg font-semibold">Financial X-Ray</h2>
          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs text-white/70">
            Diagnostic summary
          </span>
        </div>
      </div>

      <div className="xray-inner">
        <DiagnosticItem label="Biggest financial pressure" value={xray.biggestPressure} />
        <DiagnosticItem
          label="First warning age"
          value={
            xray.firstWarningAge !== null
              ? `Age ${xray.firstWarningAge} — cashflow turns negative`
              : 'None in current view'
          }
          warn={xray.firstWarningAge !== null}
        />
        <DiagnosticItem label="Strongest positive factor" value={xray.strongestPositive} positive />
        <DiagnosticItem label="Long-term wealth direction" value={xray.wealthDirection} />
        <div className="xray-cell sm:col-span-2 lg:col-span-1">
          <p className="text-xs font-medium uppercase tracking-wide text-white/50">Risk score</p>
          <p className="mt-2 flex flex-wrap items-center gap-2">
            <span className="text-3xl font-bold">{xray.riskScore.score}</span>
            <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${getRiskColor(xray.riskScore.label)}`}>
              {xray.riskScore.label}
            </span>
          </p>
        </div>
      </div>

      <div className="border-t border-white/10 px-5 py-4">
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-white/50">
          Top recommendations
        </p>
        <ol className="space-y-2 text-sm text-white/85">
          {xray.topRecommendations.map((rec, i) => (
            <li key={rec.id} className="flex gap-2">
              <span className="font-semibold text-blue-300">{i + 1}.</span>
              {rec.message}
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function DiagnosticItem({
  label,
  value,
  warn,
  positive,
}: {
  label: string
  value: string
  warn?: boolean
  positive?: boolean
}) {
  return (
    <div className="xray-cell">
      <p className="text-xs font-medium uppercase tracking-wide text-white/50">{label}</p>
      <p
        className={`mt-2 text-sm font-medium leading-snug ${
          warn ? 'text-amber-300' : positive ? 'text-teal-300' : 'text-white/90'
        }`}
      >
        {value}
      </p>
    </div>
  )
}
