export type CareerPath = 'enlisted' | 'officer'

export type ViewMode = '5' | '10' | '20' | '40' | 'full'

export type ChoiceType =
  | 'college'
  | 'house'
  | 'car'
  | 'marriage'
  | 'child'
  | 'divorce'
  | 'emergency'

export interface LifeChoice {
  id: string
  type: ChoiceType
  label: string
  icon: string
  age: number
  monthlyCost: number
  costLabel: string
  spouseIncome?: number
  durationYears?: number | null
}

export interface MilitaryAssumptions {
  /** Pre-tax TSP contribution as % of personal income (illustrative placeholder) */
  tspContributionPercent: number
  /** Target emergency fund balance in dollars */
  emergencyFundTarget: number
  /** Monthly BAH/housing allowance placeholder added to income */
  housingAllowance: number
  /** Monthly pension/retirement income placeholder (starts at retirement age) */
  retirementPensionMonthly: number
}

export interface ScenarioState {
  name: string
  careerPath: CareerPath
  customStartIncome: number
  customBaseExpenses: number
  viewMode: ViewMode
  choices: LifeChoice[]
  assumptions: MilitaryAssumptions
}

export interface SavedScenario extends ScenarioState {
  id: string
  savedAt: string
}

export interface AnnualRow {
  age: number
  income: number
  personalIncome: number
  spouseIncome: number
  housingAllowance: number
  pensionIncome: number
  baselineExpenses: number
  choiceExpenses: number
  afterChoiceExpenses: number
  tspContribution: number
  netCash: number
  annualIncome: number
  annualExpenses: number
  annualNetCash: number
  investmentGrowth: number
  projectedNetWorth: number
  lifetimeIncome: number
  lifetimeExpenses: number
}

export interface FinancialProjection {
  rows: AnnualRow[]
  endAge: number
  firstNegativeAge: number | null
  yearsWithNegativeCashflow: number
  lowestMonthlyCashflow: number
  finalNetWorth: number
  lifetimeIncome: number
  lifetimeExpenses: number
}

export type RiskLabel = 'Strong' | 'Watch' | 'Stressed' | 'High Risk'

export interface RiskFactor {
  description: string
  impact: 'positive' | 'negative' | 'neutral'
  points: number
}

export interface RiskScore {
  score: number
  label: RiskLabel
  factors: RiskFactor[]
}

export interface Recommendation {
  id: string
  priority: 'high' | 'medium' | 'low'
  message: string
  action?: string
}

export type WealthDirection = 'Growing' | 'Stable' | 'Declining' | 'At Risk'

export interface XRaySummary {
  biggestPressure: string
  firstWarningAge: number | null
  strongestPositive: string
  wealthDirection: WealthDirection
  riskScore: RiskScore
  topRecommendations: Recommendation[]
}

export interface ScenarioComparisonMetric {
  label: string
  valueA: string
  valueB: string
  winner: 'a' | 'b' | 'tie'
  higherIsBetter: boolean
}

export interface ScenarioComparison {
  scenarioA: SavedScenario
  scenarioB: SavedScenario
  projectionA: FinancialProjection
  projectionB: FinancialProjection
  riskA: RiskScore
  riskB: RiskScore
  metrics: ScenarioComparisonMetric[]
  healthier: 'a' | 'b' | 'tie'
}
