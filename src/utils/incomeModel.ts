import type { LifeChoice } from '../types/financial'
import { PENSION_MULTIPLIER } from '../data/constants'

const SPOUSE_EVENT_TYPES = new Set([
  'marriage',
  'divorce',
  'spouse_starts_work',
  'spouse_stops_work',
  'spouse_income_change',
  'spouse_pause_work',
  'spouse_returns_work',
  'loss_of_spouse',
])

export function isSpouseRelatedType(type: LifeChoice['type']): boolean {
  return SPOUSE_EVENT_TYPES.has(type)
}

export interface SpouseIncomeState {
  spouseIncome: number
  survivorBenefit: number
  isMarried: boolean
}

export function getSpouseIncomeAtAge(
  choices: LifeChoice[],
  age: number,
): SpouseIncomeState {
  let spouseIncome = 0
  let survivorBenefit = 0
  let isMarried = false
  let pausedUntilAge: number | null = null
  let incomeBeforePause = 0

  const events = choices
    .map((choice, originalIndex) => ({ ...choice, originalIndex }))
    .filter((c) => isSpouseRelatedType(c.type) && c.age <= age)
    .sort((a, b) => {
      if (a.age !== b.age) return a.age - b.age
      return a.originalIndex - b.originalIndex
    })

  for (const event of events) {
    switch (event.type) {
      case 'marriage':
        isMarried = true
        spouseIncome = event.spouseIncome ?? 0
        survivorBenefit = 0
        pausedUntilAge = null
        break
      case 'spouse_starts_work':
        if (isMarried) spouseIncome = event.spouseIncome ?? 0
        break
      case 'spouse_income_change':
        if (isMarried) spouseIncome = event.spouseIncome ?? spouseIncome
        break
      case 'spouse_stops_work':
        if (isMarried) spouseIncome = 0
        pausedUntilAge = null
        break
      case 'spouse_pause_work':
        if (isMarried) {
          incomeBeforePause = spouseIncome
          spouseIncome = 0
          const years = event.durationYears ?? 2
          pausedUntilAge = event.age + years
        }
        break
      case 'spouse_returns_work':
        if (isMarried) {
          spouseIncome = event.spouseIncome ?? event.resumeSpouseIncome ?? incomeBeforePause
          pausedUntilAge = null
        }
        break
      case 'divorce':
        isMarried = false
        spouseIncome = 0
        survivorBenefit = 0
        pausedUntilAge = null
        break
      case 'loss_of_spouse':
        isMarried = false
        spouseIncome = 0
        survivorBenefit = event.survivorBenefitMonthly ?? 0
        pausedUntilAge = null
        break
    }
  }

  // Auto-resume after pause window if no explicit return event
  if (pausedUntilAge !== null && age >= pausedUntilAge && isMarried) {
    spouseIncome = incomeBeforePause
  }

  return { spouseIncome, survivorBenefit, isMarried }
}

export function calculatePensionMonthly(
  activeDutyIncomeAtRetirement: number,
  pensionOverride: number,
): number {
  if (pensionOverride > 0) return pensionOverride
  return Math.round(activeDutyIncomeAtRetirement * PENSION_MULTIPLIER)
}

export function getPostMilitaryIncome(
  plan: import('../types/financial').PostMilitaryPlan,
  customAmount: number,
): number {
  switch (plan) {
    case 'civilian_job':
    case 'part_time':
    case 'custom':
      return customAmount
    case 'spouse_primary':
    case 'fully_retire':
    default:
      return 0
  }
}
