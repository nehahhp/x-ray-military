import type { ChoiceType } from '../types/financial'

export interface CostPreset {
  name: string
  description: string
  monthlyCost: number
  spouseIncome?: number
  survivorBenefitMonthly?: number
}

export interface ChoiceDefinition {
  type: ChoiceType
  label: string
  icon: string
  category: 'life' | 'spouse' | 'financial'
  defaultDurationYears?: number
  durationLabel?: string
  presets: CostPreset[]
  /** Income-only event — no expense modal presets required */
  incomeOnly?: boolean
}

export const choiceDefinitions: Record<ChoiceType, ChoiceDefinition> = {
  college: {
    type: 'college',
    label: 'College',
    icon: '🎓',
    category: 'life',
    defaultDurationYears: 4,
    durationLabel: '4 years',
    presets: [
      { name: 'Community college', description: 'Lower monthly school cost', monthlyCost: 200 },
      { name: 'State school', description: 'Medium monthly school cost', monthlyCost: 600 },
      { name: 'Private school', description: 'High monthly school cost', monthlyCost: 1500 },
    ],
  },
  house: {
    type: 'house',
    label: 'House',
    icon: '🏠',
    category: 'life',
    presets: [
      { name: 'Starter home', description: 'Smaller / lower-cost home', monthlyCost: 1200 },
      { name: 'Average home', description: 'Normal home payment', monthlyCost: 1800 },
      { name: 'Large home', description: 'Bigger or nicer home', monthlyCost: 2800 },
    ],
  },
  car: {
    type: 'car',
    label: 'Car',
    icon: '🚗',
    category: 'life',
    defaultDurationYears: 5,
    durationLabel: '5 years',
    presets: [
      { name: 'Used car', description: 'Lower payment', monthlyCost: 300 },
      { name: 'New car', description: 'Normal payment', monthlyCost: 600 },
      { name: 'Luxury car', description: 'High payment', monthlyCost: 1000 },
    ],
  },
  marriage: {
    type: 'marriage',
    label: 'Marriage',
    icon: '💍',
    category: 'spouse',
    presets: [
      { name: 'Small lifestyle increase', description: 'Very careful spending', monthlyCost: 300 },
      { name: 'Average lifestyle increase', description: 'Normal added cost', monthlyCost: 700 },
      { name: 'Expensive lifestyle', description: 'Higher shared lifestyle', monthlyCost: 1500 },
    ],
  },
  child: {
    type: 'child',
    label: 'Child',
    icon: '👶',
    category: 'life',
    defaultDurationYears: 18,
    durationLabel: '18 years',
    presets: [
      { name: 'Low cost', description: 'Family support / lower spending', monthlyCost: 500 },
      { name: 'Average cost', description: 'Normal monthly child cost', monthlyCost: 900 },
      { name: 'High cost', description: 'Childcare and higher expenses', monthlyCost: 1500 },
    ],
  },
  divorce: {
    type: 'divorce',
    label: 'Divorce',
    icon: '⚖️',
    category: 'spouse',
    presets: [
      { name: 'Low cost', description: 'Limited ongoing cost', monthlyCost: 500 },
      { name: 'Average cost', description: 'Ongoing legal / support cost', monthlyCost: 1200 },
      { name: 'High cost', description: 'Heavy ongoing cost', monthlyCost: 2500 },
    ],
  },
  emergency: {
    type: 'emergency',
    label: 'Emergency',
    icon: '🚑',
    category: 'financial',
    defaultDurationYears: 1,
    durationLabel: '1 year',
    presets: [
      { name: 'Small emergency', description: 'Minor repair or medical bill', monthlyCost: 300 },
      { name: 'Medium emergency', description: 'Bigger unexpected expense', monthlyCost: 800 },
      { name: 'Major emergency', description: 'Large ongoing emergency cost', monthlyCost: 2000 },
    ],
  },
  spouse_starts_work: {
    type: 'spouse_starts_work',
    label: 'Spouse starts work',
    icon: '💼',
    category: 'spouse',
    incomeOnly: true,
    presets: [
      { name: 'Part-time', description: 'Spouse begins part-time work', monthlyCost: 0, spouseIncome: 1500 },
      { name: 'Full-time', description: 'Spouse begins full-time work', monthlyCost: 0, spouseIncome: 3000 },
      { name: 'Professional', description: 'Higher-earning spouse career', monthlyCost: 0, spouseIncome: 5000 },
    ],
  },
  spouse_stops_work: {
    type: 'spouse_stops_work',
    label: 'Spouse stops work',
    icon: '🏠',
    category: 'spouse',
    incomeOnly: true,
    presets: [
      { name: 'Stays home', description: 'Spouse leaves workforce', monthlyCost: 0, spouseIncome: 0 },
    ],
  },
  spouse_income_change: {
    type: 'spouse_income_change',
    label: 'Spouse income change',
    icon: '📈',
    category: 'spouse',
    incomeOnly: true,
    presets: [
      { name: 'Pay cut', description: 'Reduced spouse earnings', monthlyCost: 0, spouseIncome: 1500 },
      { name: 'Promotion', description: 'Increased spouse earnings', monthlyCost: 0, spouseIncome: 4500 },
      { name: 'Career switch', description: 'New job, different pay', monthlyCost: 0, spouseIncome: 3500 },
    ],
  },
  spouse_pause_work: {
    type: 'spouse_pause_work',
    label: 'Spouse pauses work',
    icon: '⏸️',
    category: 'spouse',
    incomeOnly: true,
    defaultDurationYears: 2,
    durationLabel: '2 years',
    presets: [
      { name: 'Childcare pause', description: 'Spouse pauses career temporarily', monthlyCost: 0, spouseIncome: 0 },
    ],
  },
  spouse_returns_work: {
    type: 'spouse_returns_work',
    label: 'Spouse returns to work',
    icon: '▶️',
    category: 'spouse',
    incomeOnly: true,
    presets: [
      { name: 'Part-time return', description: 'Spouse resumes part-time', monthlyCost: 0, spouseIncome: 1800 },
      { name: 'Full-time return', description: 'Spouse resumes full-time', monthlyCost: 0, spouseIncome: 3200 },
    ],
  },
  loss_of_spouse: {
    type: 'loss_of_spouse',
    label: 'Loss of spouse',
    icon: '🕊️',
    category: 'spouse',
    incomeOnly: true,
    presets: [
      { name: 'With survivor benefit', description: 'Illustrative SBP-style support', monthlyCost: 400, spouseIncome: 0, survivorBenefitMonthly: 1200 },
      { name: 'Without survivor benefit', description: 'No ongoing survivor income', monthlyCost: 200, spouseIncome: 0, survivorBenefitMonthly: 0 },
    ],
  },
}

export const lifeChoiceTypes = (Object.keys(choiceDefinitions) as ChoiceType[]).filter(
  (t) => choiceDefinitions[t].category === 'life',
)

export const spouseChoiceTypes = (Object.keys(choiceDefinitions) as ChoiceType[]).filter(
  (t) => choiceDefinitions[t].category === 'spouse',
)

export const financialChoiceTypes = (Object.keys(choiceDefinitions) as ChoiceType[]).filter(
  (t) => choiceDefinitions[t].category === 'financial',
)

export const choiceTypes = Object.keys(choiceDefinitions) as ChoiceType[]

export const isIncomeOnlyChoice = (type: ChoiceType): boolean =>
  !!choiceDefinitions[type].incomeOnly
