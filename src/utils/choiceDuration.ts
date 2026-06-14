import type { LifeChoice } from '../types/financial'

function monthsActiveInAgeYear(choice: LifeChoice, age: number): number {
  const yearStart = age * 12
  const yearEnd = (age + 1) * 12

  if (choice.durationMonths != null && choice.durationMonths > 0) {
    const choiceStart = choice.age * 12
    const choiceEnd = choiceStart + choice.durationMonths
    const overlapStart = Math.max(choiceStart, yearStart)
    const overlapEnd = Math.min(choiceEnd, yearEnd)
    return Math.max(0, overlapEnd - overlapStart)
  }

  if (age < choice.age) return 0

  if (choice.durationYears != null) {
    if (age >= choice.age + choice.durationYears) return 0
  }

  return 12
}

export function isChoiceActiveAtAge(choice: LifeChoice, age: number): boolean {
  return monthsActiveInAgeYear(choice, age) > 0
}

export function getChoiceMonthlyCostAtAge(choice: LifeChoice, age: number): number {
  const months = monthsActiveInAgeYear(choice, age)
  if (months === 0) return 0
  return (choice.monthlyCost * months) / 12
}

export function getChoiceEndAge(choice: LifeChoice): number | null {
  if (choice.durationMonths != null && choice.durationMonths > 0) {
    return choice.age + Math.ceil(choice.durationMonths / 12)
  }
  if (choice.durationYears != null) {
    return choice.age + choice.durationYears
  }
  return null
}

export function formatChoiceDuration(choice: LifeChoice): string {
  if (choice.durationMonths != null && choice.durationMonths > 0) {
    return `${choice.durationMonths} month${choice.durationMonths === 1 ? '' : 's'}`
  }
  if (choice.durationYears != null) {
    return `${choice.durationYears} year${choice.durationYears === 1 ? '' : 's'}`
  }
  return 'ongoing'
}

export function getChoiceDurationYears(type: LifeChoice['type']): number | null {
  const durations: Partial<Record<LifeChoice['type'], number>> = {
    college: 4,
    car: 5,
    child: 18,
  }
  return durations[type] ?? null
}
