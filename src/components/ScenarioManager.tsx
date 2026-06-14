import { useState } from 'react'
import type { SavedScenario, ScenarioState } from '../types/financial'
import {
  deleteScenario,
  loadSavedScenarios,
  saveScenario,
} from '../utils/scenarioStorage'
import { Card, CardHeader } from './ui/Card'

interface ScenarioManagerProps {
  scenario: ScenarioState
  onLoad: (scenario: SavedScenario) => void
  onRefresh?: () => void
  compareA: string
  compareB: string
  onCompareAChange: (id: string) => void
  onCompareBChange: (id: string) => void
  savedCount: number
}

export function ScenarioManager({
  scenario,
  onLoad,
  onRefresh,
  compareA,
  compareB,
  onCompareAChange,
  onCompareBChange,
  savedCount,
}: ScenarioManagerProps) {
  const [saved, setSaved] = useState<SavedScenario[]>(() => loadSavedScenarios())
  const [saveName, setSaveName] = useState(scenario.name)
  const [showCompare, setShowCompare] = useState(false)

  const refresh = () => {
    setSaved(loadSavedScenarios())
    onRefresh?.()
  }

  const handleSave = () => {
    saveScenario({ ...scenario, name: saveName || scenario.name }, saveName)
    refresh()
  }

  const handleDelete = (id: string) => {
    deleteScenario(id)
    if (compareA === id) onCompareAChange('')
    if (compareB === id) onCompareBChange('')
    refresh()
  }

  return (
    <Card>
      <CardHeader title="Saved scenarios" description="Store and reload different life paths" />

      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={saveName}
          onChange={(e) => setSaveName(e.target.value)}
          placeholder="Scenario name"
          className="input-field flex-1"
        />
        <button type="button" onClick={handleSave} className="btn-primary shrink-0">
          Save scenario
        </button>
      </div>

      {saved.length > 0 ? (
        <ul className="mt-4 max-h-48 space-y-2 overflow-y-auto">
          {saved.map((s) => (
            <li
              key={s.id}
              className="flex items-center justify-between gap-3 rounded-xl border bg-gray-50 px-4 py-3"
              style={{ borderColor: 'var(--color-border)' }}
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-gray-900">{s.name}</p>
                <p className="text-xs" style={{ color: 'var(--color-muted)' }}>
                  {s.careerPath} · {s.choices.length} choices ·{' '}
                  {new Date(s.savedAt).toLocaleDateString()}
                </p>
              </div>
              <div className="flex shrink-0 gap-3">
                <button
                  type="button"
                  onClick={() => onLoad(s)}
                  className="text-xs font-semibold text-blue-600 hover:underline"
                >
                  Load
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(s.id)}
                  className="text-xs font-semibold text-red-600 hover:underline"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm" style={{ color: 'var(--color-muted)' }}>
          No saved scenarios yet. Save your current path to compare alternatives.
        </p>
      )}

      {savedCount >= 2 && (
        <div className="mt-5 border-t pt-4" style={{ borderColor: 'var(--color-border)' }}>
          <button
            type="button"
            onClick={() => setShowCompare(!showCompare)}
            className="text-sm font-semibold text-blue-600 hover:underline"
          >
            {showCompare ? 'Hide comparison' : 'Compare two scenarios →'}
          </button>
          {showCompare && (
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              <select
                value={compareA}
                onChange={(e) => onCompareAChange(e.target.value)}
                className="input-field"
              >
                <option value="">Scenario A</option>
                {saved.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <select
                value={compareB}
                onChange={(e) => onCompareBChange(e.target.value)}
                className="input-field"
              >
                <option value="">Scenario B</option>
                {saved.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}
    </Card>
  )
}
