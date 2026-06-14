import { choiceDefinitions } from '../data/choices'
import type {
  FinancialProjection,
  Recommendation,
  ScenarioState,
} from '../types/financial'
import { computeProjection } from './financialModel'

export function generateRecommendations(
  state: ScenarioState,
  projection?: FinancialProjection,
): Recommendation[] {
  const proj = projection ?? computeProjection(state)
  const recommendations: Recommendation[] = []

  if (proj.firstNegativeAge !== null) {
    const expensiveChoices = state.choices
      .filter((c) => c.monthlyCost >= 600 && c.type !== 'divorce')
      .sort((a, b) => b.monthlyCost - a.monthlyCost)

    const topCost = expensiveChoices[0]
    const costHint = topCost
      ? ` Try reducing ${topCost.label.toLowerCase()} or housing costs.`
      : ' Try reducing housing or transportation costs.'

    recommendations.push({
      id: 'negative-cashflow',
      priority: 'high',
      message: `Your cashflow turns negative at age ${proj.firstNegativeAge}.${costHint}`,
      action: 'Adjust high-cost choices or increase income assumptions.',
    })
  }

  const pressureTotals = new Map<string, { total: number; type: string }>()
  state.choices.forEach((choice) => {
    const key = choice.type
    const current = pressureTotals.get(key) ?? { total: 0, type: choice.label }
    pressureTotals.set(key, {
      total: current.total + choice.monthlyCost,
      type: choice.label,
    })
  })

  let maxType = ''
  let maxTotal = 0
  pressureTotals.forEach(({ total, type }, key) => {
    if (total > maxTotal) {
      maxTotal = total
      maxType = type
    }
    void key
  })

  if (maxTotal >= 800) {
    recommendations.push({
      id: 'largest-pressure',
      priority: 'medium',
      message: `${maxType} costs appear to be the largest long-term pressure ($${maxTotal.toLocaleString()}/mo when active).`,
      action: 'Compare a lower-cost preset or delay this choice by a few years.',
    })
  }

  const spouseMarriage = state.choices.find(
    (c) => c.type === 'marriage' && (c.spouseIncome ?? 0) > 0,
  )
  if (spouseMarriage && proj.firstNegativeAge === null && proj.finalNetWorth < 100000) {
    recommendations.push({
      id: 'spouse-dependency',
      priority: 'medium',
      message:
        'This plan depends heavily on spouse income. Consider testing a scenario without it.',
      action: 'Duplicate the scenario and set spouse income to zero.',
    })
  }

  state.choices.forEach((choice) => {
    if (choice.type === 'car' || choice.type === 'house') {
      const delayedState: ScenarioState = {
        ...state,
        choices: state.choices.map((c) =>
          c.id === choice.id ? { ...c, age: c.age + 2 } : c,
        ),
      }
      const delayed = computeProjection(delayedState)
      const improvement = delayed.finalNetWorth - proj.finalNetWorth

      if (improvement > 15000) {
        recommendations.push({
          id: `delay-${choice.id}`,
          priority: 'medium',
          message: `Projected net worth improves by about $${Math.round(improvement).toLocaleString()} if ${choice.label.toLowerCase()} is delayed 2 years.`,
          action: `Move ${choice.label} from age ${choice.age} to age ${choice.age + 2}.`,
        })
      }
    }
  })

  if (state.assumptions.tspContributionPercent < 5) {
    recommendations.push({
      id: 'tsp-low',
      priority: 'low',
      message:
        'Increasing TSP contributions (even 5%) can significantly improve long-term readiness.',
      action: 'Try setting TSP to 5–10% in military assumptions.',
    })
  }

  if (
    state.assumptions.emergencyFundTarget > 0 &&
    proj.finalNetWorth < state.assumptions.emergencyFundTarget &&
    !state.choices.some((c) => c.type === 'emergency')
  ) {
    recommendations.push({
      id: 'emergency-fund',
      priority: 'medium',
      message: `Building toward a $${state.assumptions.emergencyFundTarget.toLocaleString()} emergency fund would improve resilience before major life events.`,
      action: 'Reduce optional expenses or increase TSP only after cashflow is stable.',
    })
  }

  const hasHouse = state.choices.some((c) => c.type === 'house')
  const hasCollege = state.choices.some((c) => c.type === 'college')
  if (hasHouse && hasCollege) {
    recommendations.push({
      id: 'house-college-overlap',
      priority: 'low',
      message:
        'College and housing costs overlapping can create short-term stress. Stagger these if possible.',
      action: 'Review ages where both costs are active on the timeline.',
    })
  }

  if (recommendations.length === 0) {
    recommendations.push({
      id: 'healthy-plan',
      priority: 'low',
      message:
        'Your scenario shows solid financial readiness. Save it and compare against alternative paths.',
      action: 'Try adding a "what-if" scenario with one major choice changed.',
    })
  }

  const priorityOrder = { high: 0, medium: 1, low: 2 }
  return recommendations.sort(
    (a, b) => priorityOrder[a.priority] - priorityOrder[b.priority],
  )
}

export function buildXRaySummary(
  state: ScenarioState,
  projection: FinancialProjection,
  riskScore: import('../types/financial').RiskScore,
  recommendations: Recommendation[],
) {
  const pressureByType = new Map<string, number>()
  state.choices.forEach((choice) => {
    const def = choiceDefinitions[choice.type]
    const current = pressureByType.get(def.label) ?? 0
    pressureByType.set(def.label, current + choice.monthlyCost)
  })

  let biggestPressure = 'No major choice expenses yet'
  let maxPressure = 0
  pressureByType.forEach((cost, label) => {
    if (cost > maxPressure) {
      maxPressure = cost
      biggestPressure = `${label} — $${cost.toLocaleString()}/mo when active`
    }
  })

  let strongestPositive = 'Predictable military career income'
  if (state.assumptions.tspContributionPercent >= 10) {
    strongestPositive = `${state.assumptions.tspContributionPercent}% TSP contributions accelerate wealth building`
  } else if (state.choices.some((c) => (c.spouseIncome ?? 0) > 500)) {
    strongestPositive = 'Dual-income household during marriage'
  } else if (!projection.firstNegativeAge && projection.finalNetWorth > 150000) {
    strongestPositive = 'Consistent savings with positive cashflow throughout'
  }

  let wealthDirection: import('../types/financial').WealthDirection = 'Stable'
  if (projection.finalNetWorth > 200000 && projection.yearsWithNegativeCashflow === 0) {
    wealthDirection = 'Growing'
  } else if (projection.finalNetWorth < 0) {
    wealthDirection = 'At Risk'
  } else if (projection.yearsWithNegativeCashflow > 3) {
    wealthDirection = 'Declining'
  }

  return {
    biggestPressure,
    firstWarningAge: projection.firstNegativeAge,
    strongestPositive,
    wealthDirection,
    riskScore,
    topRecommendations: recommendations.slice(0, 3),
  }
}
