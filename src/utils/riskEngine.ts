import type {
  FinancialProjection,
  RiskFactor,
  RiskLabel,
  RiskScore,
  ScenarioState,
} from '../types/financial'
import { computeProjection } from './financialModel'

function clampScore(score: number): number {
  return Math.max(0, Math.min(100, Math.round(score)))
}

function getLabel(score: number): RiskLabel {
  if (score >= 80) return 'Strong'
  if (score >= 60) return 'Watch'
  if (score >= 40) return 'Stressed'
  return 'High Risk'
}

export function computeRiskScore(
  state: ScenarioState,
  projection?: FinancialProjection,
): RiskScore {
  const proj = projection ?? computeProjection(state)
  const factors: RiskFactor[] = []
  let score = 100

  if (proj.firstNegativeAge !== null) {
    const penalty = Math.min(25, 8 + (proj.endAge - proj.firstNegativeAge) * 0.5)
    score -= penalty
    factors.push({
      description: `Cashflow turns negative at age ${proj.firstNegativeAge}`,
      impact: 'negative',
      points: -Math.round(penalty),
    })
  } else {
    factors.push({
      description: 'Cashflow stays positive across the full view',
      impact: 'positive',
      points: 10,
    })
  }

  if (proj.yearsWithNegativeCashflow > 0) {
    const penalty = Math.min(20, proj.yearsWithNegativeCashflow * 3)
    score -= penalty
    factors.push({
      description: `${proj.yearsWithNegativeCashflow} year(s) with negative monthly cashflow`,
      impact: 'negative',
      points: -Math.round(penalty),
    })
  }

  const avgRow = proj.rows[Math.floor(proj.rows.length / 2)] ?? proj.rows[0]
  if (avgRow) {
    const expenseRatio = avgRow.afterChoiceExpenses / Math.max(avgRow.income, 1)
    if (expenseRatio > 0.9) {
      const penalty = Math.min(20, (expenseRatio - 0.9) * 100)
      score -= penalty
      factors.push({
        description: `High expense-to-income ratio (${Math.round(expenseRatio * 100)}%)`,
        impact: 'negative',
        points: -Math.round(penalty),
      })
    } else if (expenseRatio < 0.7) {
      factors.push({
        description: `Healthy expense-to-income ratio (${Math.round(expenseRatio * 100)}%)`,
        impact: 'positive',
        points: 5,
      })
    }
  }

  if (proj.finalNetWorth < 0) {
    score -= 25
    factors.push({
      description: 'Projected net worth is negative at end of view',
      impact: 'negative',
      points: -25,
    })
  } else if (proj.finalNetWorth < 50000) {
    score -= 10
    factors.push({
      description: 'Projected net worth is modest for long-term readiness',
      impact: 'negative',
      points: -10,
    })
  } else if (proj.finalNetWorth > 300000) {
    factors.push({
      description: 'Strong projected net worth by end of view',
      impact: 'positive',
      points: 8,
    })
  }

  const ongoingObligations = state.choices.filter(
    (c) => !c.durationYears && c.type !== 'divorce',
  )
  if (ongoingObligations.length >= 3) {
    const totalOngoing = ongoingObligations.reduce((s, c) => s + c.monthlyCost, 0)
    const penalty = Math.min(15, ongoingObligations.length * 3)
    score -= penalty
    factors.push({
      description: `Multiple ongoing obligations ($${totalOngoing.toLocaleString()}/mo combined)`,
      impact: 'negative',
      points: -Math.round(penalty),
    })
  }

  const hasEmergency = state.choices.some((c) => c.type === 'emergency')
  const emergencyFundGap = state.assumptions.emergencyFundTarget - proj.finalNetWorth
  if (hasEmergency && proj.finalNetWorth < state.assumptions.emergencyFundTarget) {
    score -= 12
    factors.push({
      description: 'Emergency event with limited savings capacity',
      impact: 'negative',
      points: -12,
    })
  } else if (state.assumptions.emergencyFundTarget > 0 && emergencyFundGap <= 0) {
    factors.push({
      description: 'Emergency fund target appears reachable',
      impact: 'positive',
      points: 5,
    })
  }

  const spouseDependent = state.choices.some(
    (c) => c.type === 'marriage' && (c.spouseIncome ?? 0) > 0,
  )
  if (spouseDependent && proj.firstNegativeAge !== null) {
    score -= 5
    factors.push({
      description: 'Plan relies on spouse income but still shows cashflow stress',
      impact: 'negative',
      points: -5,
    })
  }

  if (state.assumptions.tspContributionPercent >= 5) {
    factors.push({
      description: `TSP contribution of ${state.assumptions.tspContributionPercent}% supports retirement readiness`,
      impact: 'positive',
      points: 5,
    })
  } else if (state.assumptions.tspContributionPercent === 0) {
    score -= 8
    factors.push({
      description: 'No TSP contribution assumed',
      impact: 'negative',
      points: -8,
    })
  }

  const finalScore = clampScore(score)

  return {
    score: finalScore,
    label: getLabel(finalScore),
    factors,
  }
}

export function getRiskColor(label: RiskLabel): string {
  switch (label) {
    case 'Strong':
      return 'text-emerald-700 bg-emerald-50 border-emerald-200'
    case 'Watch':
      return 'text-amber-700 bg-amber-50 border-amber-200'
    case 'Stressed':
      return 'text-orange-700 bg-orange-50 border-orange-200'
    case 'High Risk':
      return 'text-red-700 bg-red-50 border-red-200'
  }
}
