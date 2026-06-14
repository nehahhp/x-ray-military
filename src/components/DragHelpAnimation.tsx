import { useState } from 'react'

const STORAGE_KEY = 'drag-help-dismissed'

export function DragHelpAnimation() {
  const [dismissed, setDismissed] = useState(
    () => localStorage.getItem(STORAGE_KEY) === '1',
  )

  if (dismissed) return null

  return (
    <div className="drag-help-banner">
      <div className="drag-help-content">
        <p className="text-sm font-semibold text-gray-900">How to add a life choice</p>
        <p className="text-xs" style={{ color: 'var(--color-muted)' }}>
          Drag a card from the palette onto the timeline chart, then pick a cost.
        </p>
        <div className="drag-help-demo" aria-hidden>
          <div className="drag-help-chip">🚗 Car</div>
          <div className="drag-help-cursor">👆</div>
          <div className="drag-help-chart">
            <div className="drag-help-line" />
            <div className="drag-help-drop">🚗</div>
          </div>
        </div>
      </div>
      <button
        type="button"
        className="btn-secondary text-xs"
        onClick={() => {
          localStorage.setItem(STORAGE_KEY, '1')
          setDismissed(true)
        }}
      >
        Got it
      </button>
    </div>
  )
}
