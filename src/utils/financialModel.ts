import {
  FULL_END_AGE,
  INVESTMENT_RETURN,
  RETIREMENT_AGE,
  START_AGE,
  careerPaths,
} from '../data/careerPaths'
import type {
  AnnualRow,
  FinancialProjection,
  LifeChoice,
  ScenarioState,
  ViewMode,
} from '../types/financial'

export function formatMoney(value: number): string {
  return '$' + Math.round(value).toLocaleString()
}

export function getViewEndAge(viewMode: ViewMode): number {
  if (viewMode === 'full') return FULL_END_AGE
  return Math.min(FULL_END_AGE, START_AGE + Number(viewMode))
}

export function getChoiceDurationYears(type: LifeChoice['type']): number | null {
  const durations: Partial<Record<LifeChoice['type'], number>> = {
    college: 4,
    car: 5,
    child: 18,
    emergency: 1,
  }
  return durations[type] ?? null
}

export function isChoiceActiveAtAge(choice: LifeChoice, age: number): boolean {
  if (age < choice.age) return false
  if (!choice.durationYears) return true
  return age < choice.age + choice.durationYears
}

export function getChoiceEndAge(choice: LifeChoice): number | null {
  if (!choice.durationYears) return null
  return choice.age + choice.durationYears
}

function getSpouseIncomeAtAge(choices: LifeChoice[], age: number): number {
  const relationshipEvents = choices
    .map((choice, index) => ({ ...choice, originalIndex: index }))
    .filter(
      (choice) =>
        choice.age <= age &&
        (choice.type === 'marriage' || choice.type === 'divorce'),
    )
    .sort((a, b) => {
      if (a.age !== b.age) return a.age - b.age
      return a.originalIndex - b.originalIndex
    })

  const activeMarriageSpouseIncomes: number[] = []

  relationshipEvents.forEach((choice) => {
    if (choice.type === 'marriage') {
      activeMarriageSpouseIncomes.push(choice.spouseIncome ?? 0)
    }
    if (choice.type === 'divorce') {
      activeMarriageSpouseIncomes.pop()
    }
  })

  return activeMarriageSpouseIncomes.reduce((sum, income) => sum + income, 0)
}

function getPersonalIncomeAtAge(
  careerPath: ScenarioState['careerPath'],
  customStartIncome: number,
  age: number,
): number {
  const path = careerPaths[careerPath]

  if (age <= 35) {
    return customStartIncome + (age - START_AGE) * path.yearlyGrowthUntil35
  }

  const incomeAt35 =
    customStartIncome + (35 - START_AGE) * path.yearlyGrowthUntil35
  return incomeAt35 + (age - 35) * path.yearlyGrowthAfter35
}

function getChoiceExpensesAtAge(choices: LifeChoice[], age: number): number {
  return choices
    .filter((choice) => isChoiceActiveAtAge(choice, age))
    .reduce((sum, choice) => sum + choice.monthlyCost, 0)
}

export function computeProjection(state: ScenarioState): FinancialProjection {
  const endAge = getViewEndAge(state.viewMode)
  const rows: AnnualRow[] = []
  let projectedNetWorth = 0
  let lifetimeIncome = 0
  let lifetimeExpenses = 0
  let yearsWithNegativeCashflow = 0
  let lowestMonthlyCashflow = Infinity
  let firstNegativeAge: number | null = null

  for (let age = START_AGE; age <= endAge; age++) {
    const personalIncome = getPersonalIncomeAtAge(
      state.careerPath,
      state.customStartIncome,
      age,
    )
    const spouseIncome = getSpouseIncomeAtAge(state.choices, age)
    const housingAllowance = state.assumptions.housingAllowance
    const pensionIncome =
      age >= RETIREMENT_AGE ? state.assumptions.retirementPensionMonthly : 0

    const income = personalIncome + spouseIncome + housingAllowance + pensionIncome

    const baselineExpenses = state.customBaseExpenses
    const choiceExpenses = getChoiceExpensesAtAge(state.choices, age)
    const afterChoiceExpenses = baselineExpenses + choiceExpenses

    const tspContribution =
      (personalIncome * state.assumptions.tspContributionPercent) / 100

    const netCash = income - afterChoiceExpenses - tspContribution

    const annualIncome = income * 12
    const annualExpenses = afterChoiceExpenses * 12
    const annualNetCash = netCash * 12
    const annualTsp = tspContribution * 12

    const investmentGrowth =
      projectedNetWorth > 0 ? projectedNetWorth * INVESTMENT_RETURN : 0

    // Positive savings and TSP contributions grow net worth; deficits draw it down
    projectedNetWorth =
      projectedNetWorth + investmentGrowth + annualNetCash + annualTsp

    lifetimeIncome += annualIncome
    lifetimeExpenses += annualExpenses + annualTsp

    if (netCash < 0) {
      yearsWithNegativeCashflow++
      if (firstNegativeAge === null) firstNegativeAge = age
    }

    if (netCash < lowestMonthlyCashflow) {
      lowestMonthlyCashflow = netCash
    }

    rows.push({
      age,
      income,
      personalIncome,
      spouseIncome,
      housingAllowance,
      pensionIncome,
      baselineExpenses,
      choiceExpenses,
      afterChoiceExpenses,
      tspContribution,
      netCash,
      annualIncome,
      annualExpenses,
      annualNetCash,
      investmentGrowth,
      projectedNetWorth,
      lifetimeIncome,
      lifetimeExpenses,
    })
  }

  const finalRow = rows[rows.length - 1]

  return {
    rows,
    endAge,
    firstNegativeAge,
    yearsWithNegativeCashflow,
    lowestMonthlyCashflow:
      lowestMonthlyCashflow === Infinity ? 0 : lowestMonthlyCashflow,
    finalNetWorth: finalRow?.projectedNetWorth ?? 0,
    lifetimeIncome: finalRow?.lifetimeIncome ?? 0,
    lifetimeExpenses: finalRow?.lifetimeExpenses ?? 0,
  }
}

export function createDefaultScenario(
  careerPath: ScenarioState['careerPath'] = 'enlisted',
): ScenarioState {
  const path = careerPaths[careerPath]
  return {
    name: 'Current Scenario',
    careerPath,
    customStartIncome: path.startIncome,
    customBaseExpenses: path.baselineExpenses,
    viewMode: '10',
    choices: [],
    assumptions: {
      tspContributionPercent: 5,
      emergencyFundTarget: 6000,
      housingAllowance: 0,
      retirementPensionMonthly: 0,
    },
  }
}

export function computeXRayMetrics(state: ScenarioState) {
  const projection = computeProjection(state)

  const pressureByType = new Map<string, number>()
  state.choices.forEach((choice) => {
    const current = pressureByType.get(choice.label) ?? 0
    pressureByType.set(choice.label, current + choice.monthlyCost)
  })

  let biggestPressure = 'No major choice expenses yet'
  let maxPressure = 0
  pressureByType.forEach((cost, label) => {
    if (cost > maxPressure) {
      maxPressure = cost
      biggestPressure = `${label} ($${cost.toLocaleString()}/mo when active)`
    }
  })

  const avgNetCash =
    projection.rows.reduce((sum, row) => sum + row.netCash, 0) /
    Math.max(projection.rows.length, 1)

  let strongestPositive = 'Steady military income baseline'
  if (state.choices.some((c) => c.type === 'marriage' && (c.spouseIncome ?? 0) > 0)) {
    strongestPositive = 'Spouse income adds meaningful household earnings'
  }
  if (state.assumptions.tspContributionPercent >= 10) {
    strongestPositive = `TSP savings at ${state.assumptions.tspContributionPercent}% builds long-term wealth`
  }
  if (avgNetCash > 500 && projection.finalNetWorth > 100000) {
    strongestPositive = 'Consistent positive cashflow supports growing net worth'
  }

  let wealthDirection: 'Growing' | 'Stable' | 'Declining' | 'At Risk' = 'Stable'
  if (projection.finalNetWorth > 200000 && !projection.firstNegativeAge) {
    wealthDirection = 'Growing'
  } else if (projection.finalNetWorth < 0) {
    wealthDirection = 'At Risk'
  } else if (projection.yearsWithNegativeCashflow > 3) {
    wealthDirection = 'Declining'
  }

  return {
    projection,
    biggestPressure,
    strongestPositive,
    wealthDirection,
    firstWarningAge: projection.firstNegativeAge,
  }
}
