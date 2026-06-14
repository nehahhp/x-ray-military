import type { ChoiceType } from '../types/financial'

export interface CostPreset {
  name: string
  description: string
  monthlyCost: number
}

export interface ChoiceDefinition {
  type: ChoiceType
  label: string
  icon: string
  defaultDurationYears?: number
  durationLabel?: string
  presets: CostPreset[]
}

export const choiceDefinitions: Record<ChoiceType, ChoiceDefinition> = {
  college: {
    type: 'college',
    label: 'College',
    icon: '🎓',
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
    defaultDurationYears: 1,
    durationLabel: '1 year',
    presets: [
      { name: 'Small emergency', description: 'Minor repair or medical bill', monthlyCost: 300 },
      { name: 'Medium emergency', description: 'Bigger unexpected expense', monthlyCost: 800 },
      { name: 'Major emergency', description: 'Large ongoing emergency cost', monthlyCost: 2000 },
    ],
  },
}

export const choiceTypes = Object.keys(choiceDefinitions) as ChoiceType[]
