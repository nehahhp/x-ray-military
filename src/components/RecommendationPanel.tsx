import type { Recommendation } from '../types/financial'
import { Card, CardHeader } from './ui/Card'

interface RecommendationPanelProps {
  recommendations: Recommendation[]
}

export function RecommendationPanel({ recommendations }: RecommendationPanelProps) {
  return (
    <Card>
      <CardHeader title="Recommendations" description="Actionable steps based on your current scenario" />
      <ul className="space-y-3">
        {recommendations.map((rec) => (
          <li
            key={rec.id}
            className={`rec-card ${
              rec.priority === 'high'
                ? 'rec-card--high'
                : rec.priority === 'medium'
                  ? 'rec-card--medium'
                  : 'rec-card--low'
            }`}
          >
            <p className="text-sm font-medium text-gray-900">{rec.message}</p>
            {rec.action && (
              <p className="mt-1.5 text-xs" style={{ color: 'var(--color-muted)' }}>
                <span className="font-semibold text-gray-700">Try:</span> {rec.action}
              </p>
            )}
          </li>
        ))}
      </ul>
    </Card>
  )
}
