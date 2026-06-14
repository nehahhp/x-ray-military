import type { FinancialProjection } from '../types/financial'
import { formatMoney } from '../utils/financialModel'
import { Card, CardHeader } from './ui/Card'

interface AnnualSnapshotTableProps {
  projection: FinancialProjection
}

export function AnnualSnapshotTable({ projection }: AnnualSnapshotTableProps) {
  return (
    <Card className="p-0 overflow-hidden">
      <div className="px-5 pt-5">
        <CardHeader
          title="Annual snapshot"
          description="Income, expenses, net cash, and projected net worth by age"
        />
      </div>
      <div className="data-table-scroll border-t" style={{ borderColor: 'var(--color-border)' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Age</th>
              <th className="text-right">Annual income</th>
              <th className="text-right">Annual expenses</th>
              <th className="text-right">Annual net</th>
              <th className="text-right">Investment growth</th>
              <th className="text-right">Net worth</th>
            </tr>
          </thead>
          <tbody>
            {projection.rows.map((row) => (
              <tr key={row.age}>
                <td className="font-medium text-gray-900">{row.age}</td>
                <td className="text-right">{formatMoney(row.annualGrossIncome)}</td>
                <td className="text-right">
                  {formatMoney(row.annualExpenses + row.tspContribution * 12)}
                </td>
                <td
                  className={`text-right font-medium ${
                    row.annualNetCash < 0 ? 'text-red-600' : 'text-emerald-600'
                  }`}
                >
                  {formatMoney(row.annualNetCash)}
                </td>
                <td className="text-right">{formatMoney(row.investmentGrowth)}</td>
                <td
                  className={`text-right font-medium ${
                    row.projectedNetWorth < 0 ? 'text-red-600' : 'text-emerald-600'
                  }`}
                >
                  {formatMoney(row.projectedNetWorth)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  )
}
