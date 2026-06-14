import {
  PROJECTION_END_AGE,
  PROJECTION_START_AGE,
  INVESTMENT_RETURN,
  getDefaultPensionStartAge,
  getDefaultServiceStartAge,
  DEFAULT_SOCIAL_SECURITY_MONTHLY,
  DEFAULT_MEDICARE_PREMIUM_MONTHLY,
  DEFAULT_CIVILIAN_JOB_MONTHLY,
  DEFAULT_PART_TIME_MONTHLY,
} from './constants'
import type { CareerPath } from '../types/financial'

export {
  PROJECTION_START_AGE as START_AGE,
  PROJECTION_END_AGE as FULL_END_AGE,
  INVESTMENT_RETURN,
  getDefaultPensionStartAge,
  getDefaultServiceStartAge,
}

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
  full: 'Full life (to age 80)',
}

export function createDefaultAssumptions(careerPath: CareerPath) {
  return {
    tspContributionPercent: 5,
    emergencyFundTarget: 6000,
    housingAllowance: 0,
    serviceStartAge: getDefaultServiceStartAge(careerPath),
    militaryRetirementAge: getDefaultPensionStartAge(careerPath),
    pensionMonthlyOverride: 0,
    postMilitaryPlan: 'civilian_job' as const,
    postMilitaryIncome: DEFAULT_CIVILIAN_JOB_MONTHLY,
    socialSecurityStartAge: 67,
    socialSecurityMonthly: DEFAULT_SOCIAL_SECURITY_MONTHLY,
    medicareStartAge: 65,
    medicarePremiumMonthly: DEFAULT_MEDICARE_PREMIUM_MONTHLY,
  }
}

export const POST_MILITARY_PLAN_LABELS: Record<string, string> = {
  fully_retire: 'Fully retire (pension only)',
  civilian_job: 'Civilian job',
  part_time: 'Part-time work',
  spouse_primary: 'Spouse becomes primary earner',
  custom: 'Custom monthly income',
}

export function getPostMilitaryDefaultIncome(plan: string): number {
  switch (plan) {
    case 'civilian_job':
      return DEFAULT_CIVILIAN_JOB_MONTHLY
    case 'part_time':
      return DEFAULT_PART_TIME_MONTHLY
    default:
      return 0
  }
}
