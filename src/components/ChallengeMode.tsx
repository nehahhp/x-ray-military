import { useState } from 'react'
import { challenges } from '../data/challenges'
import type { ScenarioState } from '../types/financial'
import { Card, CardHeader } from './ui/Card'

interface ChallengeModeProps {
  scenario: ScenarioState
  onApply: (next: ScenarioState) => void
}

export function ChallengeMode({ scenario, onApply }: ChallengeModeProps) {
  const [activeId, setActiveId] = useState<string | null>(null)
  const active = challenges.find((c) => c.id === activeId)

  return (
    <Card id="challenges">
      <CardHeader
        title="Challenge mode"
        description="Realistic military-family scenarios. Choose a response and see how it changes your financial path."
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {challenges.map((challenge) => (
          <button
            key={challenge.id}
            type="button"
            onClick={() => setActiveId(challenge.id)}
            className="rounded-xl border bg-white p-4 text-left transition-shadow hover:shadow-md"
            style={{ borderColor: 'var(--color-border)' }}
          >
            <span className="text-2xl">{challenge.icon}</span>
            <p className="mt-2 text-sm font-semibold text-gray-900">{challenge.title}</p>
          </button>
        ))}
      </div>

      {active && (
        <div className="mt-4 rounded-xl border bg-gray-50 p-5" style={{ borderColor: 'var(--color-border)' }}>
          <h3 className="text-base font-semibold text-gray-900">
            {active.icon} {active.title}
          </h3>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--color-muted)' }}>
            {active.story}
          </p>
          <div className="mt-4 space-y-2">
            {active.options.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className="flex w-full flex-col rounded-xl border bg-white px-4 py-3 text-left hover:border-blue-300"
                style={{ borderColor: 'var(--color-border)' }}
                onClick={() => {
                  onApply(opt.apply(scenario))
                  setActiveId(null)
                }}
              >
                <span className="text-sm font-semibold text-gray-900">{opt.label}</span>
                <span className="text-xs" style={{ color: 'var(--color-muted)' }}>
                  {opt.description}
                </span>
              </button>
            ))}
          </div>
          <button
            type="button"
            className="btn-secondary mt-3"
            onClick={() => setActiveId(null)}
          >
            Cancel
          </button>
        </div>
      )}
    </Card>
  )
}
