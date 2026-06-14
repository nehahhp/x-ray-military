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
  | 'spouse_starts_work'
  | 'spouse_stops_work'
  | 'spouse_income_change'
  | 'spouse_pause_work'
  | 'spouse_returns_work'
  | 'loss_of_spouse'

export type PostMilitaryPlan =
  | 'fully_retire'
  | 'civilian_job'
  | 'part_time'
  | 'spouse_primary'
  | 'custom'

export interface LifeChoice {
  id: string
  type: ChoiceType
  label: string
  icon: string
  age: number
  monthlyCost: number
  costLabel: string
  spouseIncome?: number
  /** Income to restore after spouse_pause_work ends (legacy saves) */
  resumeSpouseIncome?: number
  /** Survivor benefit after loss_of_spouse (legacy saves) */
  survivorBenefitMonthly?: number
  durationYears?: number | null
  /** Emergency and other short events — duration in months */
  durationMonths?: number | null
}

export interface MilitaryAssumptions {
  tspContributionPercent: number
  emergencyFundTarget: number
  housingAllowance: number
  /** Age when military service begins */
  serviceStartAge: number
  /** Age when military retirement pension begins */
  militaryRetirementAge: number
  /** Override pension amount; 0 = auto-calculate from final active-duty pay */
  pensionMonthlyOverride: number
  postMilitaryPlan: PostMilitaryPlan
  /** Custom or plan-specific post-military monthly income */
  postMilitaryIncome: number
  socialSecurityStartAge: number
  socialSecurityMonthly: number
  medicareStartAge: number
  medicarePremiumMonthly: number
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
  /** Total gross household income before deductions */
  grossIncome: number
  activeDutyIncome: number
  militaryPension: number
  postMilitaryIncome: number
  socialSecurity: number
  spouseIncome: number
  survivorBenefit: number
  housingAllowance: number
  baselineExpenses: number
  choiceExpenses: number
  medicarePremium: number
  afterChoiceExpenses: number
  tspContribution: number
  totalDeductions: number
  netCash: number
  annualGrossIncome: number
  annualExpenses: number
  annualNetCash: number
  investmentGrowth: number
  projectedNetWorth: number
  lifetimeIncome: number
  lifetimeExpenses: number
  /** @deprecated use grossIncome — kept for chart compatibility */
  income: number
  personalIncome: number
  pensionIncome: number
}

export interface MonteCarloResult {
  conservative: number
  expected: number
  optimistic: number
  endAge: number
}

export interface FinancialProjection {
  rows: AnnualRow[]
  startAge: number
  endAge: number
  firstNegativeAge: number | null
  yearsWithNegativeCashflow: number
  lowestMonthlyCashflow: number
  finalNetWorth: number
  lifetimeIncome: number
  lifetimeExpenses: number
  pensionStartAge: number
  monteCarlo: MonteCarloResult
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

export interface ChallengeOption {
  id: string
  label: string
  description: string
  /** Partial scenario updates applied when chosen */
  apply: (scenario: ScenarioState) => ScenarioState
}

export interface ChallengeDefinition {
  id: string
  title: string
  story: string
  icon: string
  options: ChallengeOption[]
}

export interface CashflowBreakdownLine {
  label: string
  amount: number
  type: 'income' | 'deduction' | 'expense' | 'total'
}
