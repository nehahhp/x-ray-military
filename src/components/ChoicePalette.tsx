import { choiceDefinitions } from '../data/choices'
import type { ChoiceType } from '../types/financial'
import { Card, CardHeader } from './ui/Card'

interface ChoicePaletteProps {
  onDragStart: (type: ChoiceType) => void
}

function ChoiceGroup({
  title,
  types,
  onDragStart,
}: {
  title: string
  types: ChoiceType[]
  onDragStart: (type: ChoiceType) => void
}) {
  return (
    <div>
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500">{title}</p>
      <div className="flex flex-wrap gap-2">
        {types.map((type) => {
          const def = choiceDefinitions[type]
          return (
            <div
              key={type}
              draggable
              onDragStart={(e) => {
                e.dataTransfer.setData('choiceType', type)
                e.dataTransfer.effectAllowed = 'copy'
                onDragStart(type)
              }}
              className="choice-chip"
            >
              <span className="text-2xl">{def.icon}</span>
              <span className="mt-1 text-xs font-semibold text-gray-800">{def.label}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function ChoicePalette({ onDragStart }: ChoicePaletteProps) {
  return (
    <Card>
      <CardHeader
        title="Life choices"
        description="Drag an event onto the timeline. Life, spouse, and financial events are grouped below."
      />
      <div className="space-y-4">
        <ChoiceGroup
          title="Life events"
          types={['college', 'house', 'car', 'marriage', 'child', 'divorce']}
          onDragStart={onDragStart}
        />
        <ChoiceGroup
          title="Spouse & work"
          types={[
            'spouse_starts_work',
            'spouse_stops_work',
            'spouse_income_change',
            'spouse_pause_work',
            'spouse_returns_work',
            'loss_of_spouse',
          ]}
          onDragStart={onDragStart}
        />
        <ChoiceGroup title="Financial shocks" types={['emergency']} onDragStart={onDragStart} />
      </div>
    </Card>
  )
}
