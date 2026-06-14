import { START_AGE } from '../data/careerPaths'
import {
  INVESTMENT_RETURN,
  MARKET_VOLATILITY,
  MONTE_CARLO_SIMULATIONS,
} from '../data/constants'
import type { MonteCarloResult, ScenarioState } from '../types/financial'
import {
  calculatePensionMonthly,
  getPostMilitaryIncome,
  getSpouseIncomeAtAge,
} from './incomeModel'
import { careerPaths } from '../data/careerPaths'

function randomNormal(mean: number, stdDev: number): number {
  const u1 = Math.random()
  const u2 = Math.random()
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
  return mean + z * stdDev
}

function getActiveDutyIncome(state: ScenarioState, age: number): number {
  if (age < state.assumptions.serviceStartAge) return 0
  if (age >= state.assumptions.militaryRetirementAge) return 0

  const path = careerPaths[state.careerPath]
  const startAge = state.assumptions.serviceStartAge

  if (age <= 35) {
    return state.customStartIncome + (age - startAge) * path.yearlyGrowthUntil35
  }
  const incomeAt35 =
    state.customStartIncome + (35 - startAge) * path.yearlyGrowthUntil35
  return incomeAt35 + (age - 35) * path.yearlyGrowthAfter35
}

function simulateNetWorthPath(
  state: ScenarioState,
  endAge: number,
  pensionMonthly: number,
  useRandomReturns: boolean,
): number {
  let netWorth = 0

  for (let age = START_AGE; age <= endAge; age++) {
    const activeDuty = getActiveDutyIncome(state, age)
    const militaryPension =
      age >= state.assumptions.militaryRetirementAge ? pensionMonthly : 0
    const { spouseIncome, survivorBenefit } = getSpouseIncomeAtAge(state.choices, age)

    const postMil =
      age >= state.assumptions.militaryRetirementAge
        ? getPostMilitaryIncome(state.assumptions.postMilitaryPlan, state.assumptions.postMilitaryIncome)
        : 0

    const socialSecurity =
      age >= state.assumptions.socialSecurityStartAge
        ? state.assumptions.socialSecurityMonthly
        : 0

    const housing =
      age < state.assumptions.militaryRetirementAge
        ? state.assumptions.housingAllowance
        : 0

    const gross =
      activeDuty +
      militaryPension +
      postMil +
      socialSecurity +
      spouseIncome +
      survivorBenefit +
      housing

    const choiceExpenses = state.choices
      .filter((c) => {
        if (age < c.age) return false
        if (!c.durationYears) return true
        return age < c.age + c.durationYears
      })
      .reduce((s, c) => s + c.monthlyCost, 0)

    const medicare =
      age >= state.assumptions.medicareStartAge
        ? state.assumptions.medicarePremiumMonthly
        : 0

    const expenses = state.customBaseExpenses + choiceExpenses + medicare
    const tsp = (activeDuty * state.assumptions.tspContributionPercent) / 100
    const annualNet = (gross - expenses - tsp) * 12
    const annualTsp = tsp * 12

    const annualReturn = useRandomReturns
      ? randomNormal(INVESTMENT_RETURN, MARKET_VOLATILITY)
      : INVESTMENT_RETURN

    const growth = netWorth > 0 ? netWorth * annualReturn : 0
    netWorth = netWorth + growth + annualNet + annualTsp
  }

  return netWorth
}

function percentile(sorted: number[], p: number): number {
  const idx = Math.floor((sorted.length - 1) * p)
  return sorted[idx] ?? 0
}

export function runMonteCarlo(
  state: ScenarioState,
  endAge: number,
  pensionMonthly?: number,
): MonteCarloResult {
  const retirementAge = state.assumptions.militaryRetirementAge
  const activeAtRetirement = getActiveDutyIncome(state, retirementAge)
  const pension =
    pensionMonthly ??
    calculatePensionMonthly(activeAtRetirement, state.assumptions.pensionMonthlyOverride)

  const results: number[] = []

  for (let i = 0; i < MONTE_CARLO_SIMULATIONS; i++) {
    results.push(simulateNetWorthPath(state, endAge, pension, true))
  }

  results.sort((a, b) => a - b)

  return {
    conservative: Math.round(percentile(results, 0.1)),
    expected: Math.round(percentile(results, 0.5)),
    optimistic: Math.round(percentile(results, 0.9)),
    endAge,
  }
}
