import { choiceTypes, choiceDefinitions } from '../data/choices'
import type { ChoiceType } from '../types/financial'
import { Card, CardHeader } from './ui/Card'

interface ChoicePaletteProps {
  onDragStart: (type: ChoiceType) => void
}

export function ChoicePalette({ onDragStart }: ChoicePaletteProps) {
  return (
    <Card>
      <CardHeader
        title="Life choices"
        description="Drag an event onto the timeline, then select a cost preset or enter a custom amount."
      />
      <div className="flex flex-wrap gap-3">
        {choiceTypes.map((type) => {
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
    </Card>
  )
}
