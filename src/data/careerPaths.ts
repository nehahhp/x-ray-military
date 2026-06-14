import type { CareerPath } from '../types/financial'

export const START_AGE = 18
export const FULL_END_AGE = 62
export const RETIREMENT_AGE = 42
export const INVESTMENT_RETURN = 0.08

export interface CareerPathConfig {
  label: string
  startIncome: number
  yearlyGrowthUntil35: number
  yearlyGrowthAfter35: number
  baselineExpenses: number
}

export const careerPaths: Record<CareerPath, CareerPathConfig> = {
  enlisted: {
    label: 'Enlisted',
    startIncome: 2400,
    yearlyGrowthUntil35: 180,
    yearlyGrowthAfter35: 80,
    baselineExpenses: 1000,
  },
  officer: {
    label: 'Officer',
    startIncome: 4800,
    yearlyGrowthUntil35: 250,
    yearlyGrowthAfter35: 100,
    baselineExpenses: 2000,
  },
}

export const viewModeLabels: Record<string, string> = {
  '5': '5 years',
  '10': '10 years',
  '20': '20 years',
  '40': '40 years',
  full: 'Full career',
}

export const defaultAssumptions = {
  tspContributionPercent: 5,
  emergencyFundTarget: 6000,
  housingAllowance: 0,
  retirementPensionMonthly: 0,
}
