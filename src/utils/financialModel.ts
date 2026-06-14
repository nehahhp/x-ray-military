import {
  FULL_END_AGE,
  INVESTMENT_RETURN,
  careerPaths,
  createDefaultAssumptions,
} from '../data/careerPaths'
import type {
  AnnualRow,
  CashflowBreakdownLine,
  FinancialProjection,
  LifeChoice,
  ScenarioState,
  ViewMode,
} from '../types/financial'
import { formatMoney } from './formatMoney'
import {
  getChoiceMonthlyCostAtAge,
  isChoiceActiveAtAge,
} from './choiceDuration'
import {
  calculatePensionMonthly,
  getPostMilitaryIncome,
  getSpouseIncomeAtAge,
} from './incomeModel'
import { runMonteCarlo } from './monteCarlo'
import { applyWealthAllocation, totalNetWorth } from './wealthAllocator'

export { formatMoney, formatCompactMoney, formatChartAxis, pickChartScale } from './formatMoney'
export {
  getChoiceDurationYears,
  getChoiceEndAge,
  isChoiceActiveAtAge,
  formatChoiceDuration,
} from './choiceDuration'

export function getGraphStartAge(state: ScenarioState): number {
  return state.assumptions.serviceStartAge
}

export function getViewEndAge(viewMode: ViewMode, graphStartAge: number): number {
  if (viewMode === 'full') return FULL_END_AGE
  return Math.min(FULL_END_AGE, graphStartAge + Number(viewMode))
}

function getActiveDutyIncomeAtAge(
  careerPath: ScenarioState['careerPath'],
  customStartIncome: number,
  serviceStartAge: number,
  age: number,
): number {
  if (age < serviceStartAge) return 0

  const path = careerPaths[careerPath]
  const startAge = serviceStartAge

  if (age <= 35) {
    return customStartIncome + (age - startAge) * path.yearlyGrowthUntil35
  }

  const incomeAt35 =
    customStartIncome + (35 - startAge) * path.yearlyGrowthUntil35
  return incomeAt35 + (age - 35) * path.yearlyGrowthAfter35
}

function getChoiceExpensesAtAge(choices: LifeChoice[], age: number): number {
  return choices
    .filter((choice) => isChoiceActiveAtAge(choice, age))
    .reduce((sum, choice) => sum + getChoiceMonthlyCostAtAge(choice, age), 0)
}

function buildAnnualRow(
  state: ScenarioState,
  age: number,
  lifetimeIncome: number,
  lifetimeExpenses: number,
  pensionMonthly: number,
) {
  const { assumptions } = state
  const activeDuty =
    age < assumptions.militaryRetirementAge
      ? getActiveDutyIncomeAtAge(
          state.careerPath,
          state.customStartIncome,
          assumptions.serviceStartAge,
          age,
        )
      : 0

  const militaryPension =
    age >= assumptions.militaryRetirementAge ? pensionMonthly : 0

  const { spouseIncome, survivorBenefit } = getSpouseIncomeAtAge(state.choices, age)

  const postMil =
    age >= assumptions.militaryRetirementAge
      ? getPostMilitaryIncome(assumptions.postMilitaryPlan, assumptions.postMilitaryIncome)
      : 0

  const socialSecurity =
    age >= assumptions.socialSecurityStartAge ? assumptions.socialSecurityMonthly : 0

  const housingAllowance =
    age < assumptions.militaryRetirementAge ? assumptions.housingAllowance : 0

  const grossIncome =
    activeDuty +
    militaryPension +
    postMil +
    socialSecurity +
    spouseIncome +
    survivorBenefit +
    housingAllowance

  const baselineExpenses = state.customBaseExpenses
  const choiceExpenses = getChoiceExpensesAtAge(state.choices, age)
  const medicarePremium =
    age >= assumptions.medicareStartAge ? assumptions.medicarePremiumMonthly : 0

  const afterChoiceExpenses = baselineExpenses + choiceExpenses + medicarePremium
  const tspContribution = (activeDuty * assumptions.tspContributionPercent) / 100

  const annualGrossIncome = grossIncome * 12
  const annualExpenses = afterChoiceExpenses * 12
  const annualTsp = tspContribution * 12
  const annualNetBeforeGrowth = (grossIncome - afterChoiceExpenses - tspContribution) * 12

  return {
    age,
    grossIncome,
    activeDutyIncome: activeDuty,
    militaryPension,
    postMilitaryIncome: postMil,
    socialSecurity,
    spouseIncome,
    survivorBenefit,
    housingAllowance,
    baselineExpenses,
    choiceExpenses,
    medicarePremium,
    afterChoiceExpenses,
    tspContribution,
    annualGrossIncome,
    annualExpenses,
    lifetimeIncome: lifetimeIncome + annualGrossIncome,
    lifetimeExpenses: lifetimeExpenses + annualExpenses + annualTsp,
    income: grossIncome,
    personalIncome: activeDuty + postMil,
    pensionIncome: militaryPension,
    annualNetBeforeGrowth,
    annualTsp,
  }
}

export function computeProjection(state: ScenarioState): FinancialProjection {
  const startAge = getGraphStartAge(state)
  const endAge = getViewEndAge(state.viewMode, startAge)
  const rows: AnnualRow[] = []
  let cashReserves = 0
  let investedBalance = 0
  let lifetimeIncome = 0
  let lifetimeExpenses = 0
  let yearsWithNegativeCashflow = 0
  let lowestMonthlyCashflow = Infinity
  let firstNegativeAge: number | null = null

  const retirementAge = state.assumptions.militaryRetirementAge
  const activeDutyAtRetirement = getActiveDutyIncomeAtAge(
    state.careerPath,
    state.customStartIncome,
    state.assumptions.serviceStartAge,
    retirementAge,
  )
  const pensionMonthly = calculatePensionMonthly(
    activeDutyAtRetirement,
    state.assumptions.pensionMonthlyOverride,
  )

  for (let age = startAge; age <= endAge; age++) {
    const partial = buildAnnualRow(
      state,
      age,
      lifetimeIncome,
      lifetimeExpenses,
      pensionMonthly,
    )

    lifetimeIncome = partial.lifetimeIncome
    lifetimeExpenses = partial.lifetimeExpenses

    const netCash = partial.grossIncome - partial.afterChoiceExpenses - partial.tspContribution
    const totalDeductions = partial.tspContribution + partial.afterChoiceExpenses
    const annualNetCash = partial.annualNetBeforeGrowth

    const investmentGrowth =
      investedBalance > 0 ? investedBalance * INVESTMENT_RETURN : 0
    investedBalance += investmentGrowth

    const allocated = applyWealthAllocation(
      cashReserves,
      investedBalance,
      annualNetCash,
      partial.annualTsp,
      state.assumptions.emergencyFundTarget,
    )
    cashReserves = allocated.cashReserves
    investedBalance = allocated.investedBalance

    const projectedNetWorth = totalNetWorth(cashReserves, investedBalance)

    if (netCash < 0) {
      yearsWithNegativeCashflow++
      if (firstNegativeAge === null) firstNegativeAge = age
    }
    if (netCash < lowestMonthlyCashflow) lowestMonthlyCashflow = netCash

    rows.push({
      ...partial,
      totalDeductions,
      netCash,
      annualNetCash,
      investmentGrowth,
      projectedNetWorth,
    })
  }

  const finalRow = rows[rows.length - 1]
  const monteCarlo = runMonteCarlo(state, startAge, endAge, pensionMonthly)

  return {
    rows,
    startAge,
    endAge,
    firstNegativeAge,
    yearsWithNegativeCashflow,
    lowestMonthlyCashflow:
      lowestMonthlyCashflow === Infinity ? 0 : lowestMonthlyCashflow,
    finalNetWorth: finalRow?.projectedNetWorth ?? 0,
    lifetimeIncome: finalRow?.lifetimeIncome ?? 0,
    lifetimeExpenses: finalRow?.lifetimeExpenses ?? 0,
    pensionStartAge: state.assumptions.militaryRetirementAge,
    monteCarlo,
  }
}

export function getCashflowBreakdown(
  state: ScenarioState,
  age?: number,
): CashflowBreakdownLine[] {
  const projection = computeProjection({ ...state, viewMode: 'full' })
  const targetAge = age ?? projection.startAge
  const row = projection.rows.find((r) => r.age === targetAge) ?? projection.rows[0]
  if (!row) return []

  const lines: CashflowBreakdownLine[] = [
    { label: 'Active-duty pay', amount: row.activeDutyIncome, type: 'income' },
  ]

  if (row.militaryPension > 0)
    lines.push({ label: 'Military pension', amount: row.militaryPension, type: 'income' })
  if (row.postMilitaryIncome > 0)
    lines.push({ label: 'Post-military income', amount: row.postMilitaryIncome, type: 'income' })
  if (row.socialSecurity > 0)
    lines.push({ label: 'Social Security (est.)', amount: row.socialSecurity, type: 'income' })
  if (row.spouseIncome > 0)
    lines.push({ label: 'Spouse income', amount: row.spouseIncome, type: 'income' })
  if (row.survivorBenefit > 0)
    lines.push({ label: 'Survivor benefit (est.)', amount: row.survivorBenefit, type: 'income' })
  if (row.housingAllowance > 0)
    lines.push({ label: 'Housing allowance (BAH)', amount: row.housingAllowance, type: 'income' })

  lines.push({ label: 'Gross household income', amount: row.grossIncome, type: 'total' })

  if (row.tspContribution > 0)
    lines.push({
      label: `TSP contribution (${state.assumptions.tspContributionPercent}%)`,
      amount: -row.tspContribution,
      type: 'deduction',
    })

  lines.push({ label: 'Base living expenses', amount: -row.baselineExpenses, type: 'expense' })

  if (row.choiceExpenses > 0)
    lines.push({ label: 'Life choice expenses', amount: -row.choiceExpenses, type: 'expense' })

  if (row.medicarePremium > 0)
    lines.push({ label: 'Medicare premium (est.)', amount: -row.medicarePremium, type: 'expense' })

  lines.push({ label: 'Monthly net cash', amount: row.netCash, type: 'total' })

  return lines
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
    assumptions: createDefaultAssumptions(careerPath),
  }
}

export function mergeScenarioDefaults(saved: ScenarioState): ScenarioState {
  const defaults = createDefaultScenario(saved.careerPath)
  return {
    ...defaults,
    ...saved,
    assumptions: { ...defaults.assumptions, ...saved.assumptions },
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
      biggestPressure = `${label} (${formatMoney(cost)}/mo when active)`
    }
  })

  let strongestPositive = 'Predictable military career income'
  if (state.assumptions.tspContributionPercent >= 10) {
    strongestPositive = `${state.assumptions.tspContributionPercent}% TSP builds long-term wealth`
  } else if (state.choices.some((c) => (c.spouseIncome ?? 0) > 500)) {
    strongestPositive = 'Dual-income household supports flexibility'
  }

  let wealthDirection: 'Growing' | 'Stable' | 'Declining' | 'At Risk' = 'Stable'
  if (projection.monteCarlo.expected > 200000 && !projection.firstNegativeAge) {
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
