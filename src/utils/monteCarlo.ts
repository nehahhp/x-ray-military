import {
  INVESTMENT_RETURN,
  MARKET_VOLATILITY,
  MONTE_CARLO_SIMULATIONS,
} from '../data/constants'
import { careerPaths } from '../data/careerPaths'
import type { MonteCarloResult, ScenarioState } from '../types/financial'
import { getChoiceMonthlyCostAtAge, isChoiceActiveAtAge } from './choiceDuration'
import {
  calculatePensionMonthly,
  getPostMilitaryIncome,
  getSpouseIncomeAtAge,
} from './incomeModel'
import { applyWealthAllocation, totalNetWorth } from './wealthAllocator'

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
  startAge: number,
  endAge: number,
  pensionMonthly: number,
  useRandomReturns: boolean,
): number {
  let cashReserves = 0
  let investedBalance = 0

  for (let age = startAge; age <= endAge; age++) {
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
      .filter((c) => isChoiceActiveAtAge(c, age))
      .reduce((s, c) => s + getChoiceMonthlyCostAtAge(c, age), 0)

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

    const growth = investedBalance > 0 ? investedBalance * annualReturn : 0
    investedBalance += growth

    const allocated = applyWealthAllocation(
      cashReserves,
      investedBalance,
      annualNet,
      annualTsp,
      state.assumptions.emergencyFundTarget,
    )
    cashReserves = allocated.cashReserves
    investedBalance = allocated.investedBalance
  }

  return totalNetWorth(cashReserves, investedBalance)
}

function percentile(sorted: number[], p: number): number {
  const idx = Math.floor((sorted.length - 1) * p)
  return sorted[idx] ?? 0
}

export function runMonteCarlo(
  state: ScenarioState,
  startAge: number,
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
    results.push(simulateNetWorthPath(state, startAge, endAge, pension, true))
  }

  results.sort((a, b) => a - b)

  return {
    conservative: Math.round(percentile(results, 0.1)),
    expected: Math.round(percentile(results, 0.5)),
    optimistic: Math.round(percentile(results, 0.9)),
    endAge,
  }
}
