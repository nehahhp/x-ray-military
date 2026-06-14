import type { FinancialProjection, RiskScore } from '../types/financial'
import { formatMoney } from '../utils/financialModel'

interface HeroStatsProps {
  projection: FinancialProjection
  risk: RiskScore
}

export function HeroStats({ projection, risk }: HeroStatsProps) {
  const final = projection.rows[projection.rows.length - 1]
  if (!final) return null

  const riskHue =
    risk.score >= 80 ? 'hero-stat--teal' : risk.score >= 60 ? 'hero-stat--blue' : 'hero-stat--purple'

  return (
    <div className="hero-stats">
      <div className={`hero-stat ${riskHue}`}>
        <p className="hero-stat-label">Financial risk score</p>
        <div className="hero-stat-row">
          <span className="hero-stat-value">{risk.score}</span>
          <div className="hero-stat-meta">
            <span className="hero-stat-badge">{risk.label}</span>
            <span className="hero-stat-sub">out of 100</span>
          </div>
        </div>
        <div className="hero-progress">
          <div className="hero-progress-fill" style={{ width: `${risk.score}%` }} />
        </div>
      </div>

      <div className="hero-stat hero-stat--blue">
        <p className="hero-stat-label">Projected net worth</p>
        <p className="hero-stat-value hero-stat-value--sm">
          {formatMoney(final.projectedNetWorth)}
        </p>
        <p className="hero-stat-sub">At age {projection.endAge}</p>
      </div>

      <div
        className={`hero-stat ${final.netCash >= 0 ? 'hero-stat--teal' : 'hero-stat--warn'}`}
      >
        <p className="hero-stat-label">Monthly net cash</p>
        <p className="hero-stat-value hero-stat-value--sm">{formatMoney(final.netCash)}</p>
        <p className="hero-stat-sub">
          {projection.firstNegativeAge !== null
            ? `Negative from age ${projection.firstNegativeAge}`
            : 'Positive across view'}
        </p>
      </div>
    </div>
  )
}
