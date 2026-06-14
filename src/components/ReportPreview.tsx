import type { FinancialProjection, Recommendation, RiskScore, ScenarioState } from '../types/financial'
import { careerPaths } from '../data/careerPaths'
import { formatMoney } from '../utils/financialModel'

interface ReportPreviewProps {
  scenario: ScenarioState
  projection: FinancialProjection
  risk: RiskScore
  recommendations: Recommendation[]
}

export function ReportPreview({
  scenario,
  projection,
  risk,
  recommendations,
}: ReportPreviewProps) {
  const final = projection.rows[projection.rows.length - 1]

  return (
    <div id="print-report" className="hidden print:block">
      <h1 className="text-2xl font-bold">Life Path Financial X-Ray — Report</h1>
      <p className="text-sm text-gray-600">Generated {new Date().toLocaleString()}</p>

      <section className="mt-6">
        <h2 className="text-lg font-bold">Scenario: {scenario.name}</h2>
        <ul className="mt-2 text-sm">
          <li>Career: {careerPaths[scenario.careerPath].label}</li>
          <li>Starting income: {formatMoney(scenario.customStartIncome)}/mo</li>
          <li>Base expenses: {formatMoney(scenario.customBaseExpenses)}/mo</li>
          <li>TSP: {scenario.assumptions.tspContributionPercent}%</li>
          <li>View: through age {projection.endAge}</li>
        </ul>
      </section>

      <section className="mt-6">
        <h2 className="text-lg font-bold">Risk score: {risk.score}/100 ({risk.label})</h2>
      </section>

      <section className="mt-6">
        <h2 className="text-lg font-bold">Recommendations</h2>
        <ol className="mt-2 list-decimal pl-5 text-sm">
          {recommendations.map((r) => (
            <li key={r.id}>{r.message}</li>
          ))}
        </ol>
      </section>

      <section className="mt-6">
        <h2 className="text-lg font-bold">Choices</h2>
        <ul className="mt-2 text-sm">
          {scenario.choices.map((c) => (
            <li key={c.id}>
              {c.label} at age {c.age} — {formatMoney(c.monthlyCost)}/mo
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-6">
        <h2 className="text-lg font-bold">
          Final projected net worth: {formatMoney(final?.projectedNetWorth ?? 0)}
        </h2>
      </section>

      <section className="mt-6">
        <h2 className="text-lg font-bold">Annual snapshot</h2>
        <table className="mt-2 w-full border-collapse text-xs">
          <thead>
            <tr className="border-b">
              <th className="py-1 text-left">Age</th>
              <th className="py-1 text-right">Income</th>
              <th className="py-1 text-right">Expenses</th>
              <th className="py-1 text-right">Net</th>
              <th className="py-1 text-right">Net worth</th>
            </tr>
          </thead>
          <tbody>
            {projection.rows.map((row) => (
              <tr key={row.age} className="border-b">
                <td className="py-1">{row.age}</td>
                <td className="py-1 text-right">{formatMoney(row.annualGrossIncome)}</td>
                <td className="py-1 text-right">
                  {formatMoney(row.annualExpenses + row.tspContribution * 12)}
                </td>
                <td className="py-1 text-right">{formatMoney(row.annualNetCash)}</td>
                <td className="py-1 text-right">{formatMoney(row.projectedNetWorth)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}

export function PrintReportButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 print:hidden"
    >
      Generate report / Print summary
    </button>
  )
}
