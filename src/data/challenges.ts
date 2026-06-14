import type { ChallengeDefinition, ScenarioState } from '../types/financial'

function addChoice(
  state: ScenarioState,
  partial: Omit<import('../types/financial').LifeChoice, 'id'>,
): ScenarioState {
  return {
    ...state,
    choices: [...state.choices, { ...partial, id: crypto.randomUUID() }],
  }
}

export const challenges: ChallengeDefinition[] = [
  {
    id: 'spouse-stops',
    title: 'Spouse leaves the workforce',
    icon: '💼',
    story:
      'Your spouse wants to stay home after a move. Household income drops, but childcare and commute costs may fall too. How do you respond?',
    options: [
      {
        id: 'cut-expenses',
        label: 'Cut discretionary spending',
        description: 'Reduce car and lifestyle costs to match one income.',
        apply: (s) =>
          addChoice(s, {
            type: 'spouse_stops_work',
            label: 'Spouse stops work',
            icon: '🏠',
            age: 28,
            monthlyCost: 0,
            costLabel: 'Stays home',
            spouseIncome: 0,
          }),
      },
      {
        id: 'keep-spending',
        label: 'Maintain current spending',
        description: 'Keep lifestyle — cashflow gets tighter.',
        apply: (s) =>
          addChoice(s, {
            type: 'spouse_stops_work',
            label: 'Spouse stops work',
            icon: '🏠',
            age: 28,
            monthlyCost: 0,
            costLabel: 'Stays home',
            spouseIncome: 0,
          }),
      },
    ],
  },
  {
    id: 'medical-emergency',
    title: 'Unexpected medical costs',
    icon: '🏥',
    story:
      'A family member needs ongoing treatment not fully covered by TRICARE. Monthly out-of-pocket costs rise for at least a year.',
    options: [
      {
        id: 'medium-emergency',
        label: 'Use emergency fund & trim budget',
        description: 'Add moderate medical costs; reduce optional spending.',
        apply: (s) =>
          addChoice(s, {
            type: 'emergency',
            label: 'Emergency',
            icon: '🚑',
            age: 32,
            monthlyCost: 800,
            costLabel: 'Medical costs',
            durationYears: 1,
          }),
      },
      {
        id: 'major-emergency',
        label: 'Take on debt to cover costs',
        description: 'Higher ongoing cost with long-term impact.',
        apply: (s) =>
          addChoice(s, {
            type: 'emergency',
            label: 'Emergency',
            icon: '🚑',
            age: 32,
            monthlyCost: 2000,
            costLabel: 'Major medical',
            durationYears: 1,
          }),
      },
    ],
  },
  {
    id: 'housing-shock',
    title: 'Housing cost increases after PCS',
    icon: '🏠',
    story:
      'At your new duty station, housing costs more than expected. BAH may not fully cover rent or your mortgage payment rises.',
    options: [
      {
        id: 'starter-home',
        label: 'Choose a smaller home',
        description: 'Lower housing payment, less space.',
        apply: (s) =>
          addChoice(s, {
            type: 'house',
            label: 'House',
            icon: '🏠',
            age: 26,
            monthlyCost: 1400,
            costLabel: 'PCS housing increase',
          }),
      },
      {
        id: 'large-home',
        label: 'Keep preferred housing',
        description: 'Higher payment strains monthly cashflow.',
        apply: (s) =>
          addChoice(s, {
            type: 'house',
            label: 'House',
            icon: '🏠',
            age: 26,
            monthlyCost: 2400,
            costLabel: 'High housing cost',
          }),
      },
    ],
  },
  {
    id: 'childcare',
    title: 'Childcare costs spike',
    icon: '👶',
    story:
      'After a child arrives, your spouse pauses work and childcare adds significant monthly expense.',
    options: [
      {
        id: 'pause-and-child',
        label: 'Spouse pauses work + average childcare',
        description: 'Dual impact on income and expenses.',
        apply: (s) => {
          let next = addChoice(s, {
            type: 'child',
            label: 'Child',
            icon: '👶',
            age: 30,
            monthlyCost: 900,
            costLabel: 'Average child cost',
            durationYears: 18,
          })
          next = addChoice(next, {
            type: 'spouse_pause_work',
            label: 'Spouse pauses work',
            icon: '⏸️',
            age: 30,
            monthlyCost: 0,
            costLabel: 'Childcare pause',
            durationYears: 2,
          })
          return next
        },
      },
      {
        id: 'spouse-works',
        label: 'Spouse keeps working + high childcare',
        description: 'Maintain income but pay premium childcare.',
        apply: (s) =>
          addChoice(s, {
            type: 'child',
            label: 'Child',
            icon: '👶',
            age: 30,
            monthlyCost: 1500,
            costLabel: 'High childcare',
            durationYears: 18,
          }),
      },
    ],
  },
  {
    id: 'car-breakdown',
    title: 'Vehicle breakdown',
    icon: '🚗',
    story:
      'Your car needs replacing during a deployment. A new payment starts while household stress is already high.',
    options: [
      {
        id: 'used-car',
        label: 'Buy a used vehicle',
        description: 'Lower monthly payment.',
        apply: (s) =>
          addChoice(s, {
            type: 'car',
            label: 'Car',
            icon: '🚗',
            age: 27,
            monthlyCost: 350,
            costLabel: 'Used car payment',
            durationYears: 5,
          }),
      },
      {
        id: 'new-car',
        label: 'Finance a new vehicle',
        description: 'Higher payment for reliability.',
        apply: (s) =>
          addChoice(s, {
            type: 'car',
            label: 'Car',
            icon: '🚗',
            age: 27,
            monthlyCost: 650,
            costLabel: 'New car payment',
            durationYears: 5,
          }),
      },
    ],
  },
]
