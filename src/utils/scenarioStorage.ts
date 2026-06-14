import type { SavedScenario, ScenarioState } from '../types/financial'

const STORAGE_KEY = 'milfin-scenarios-v1'

export function loadSavedScenarios(): SavedScenario[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as SavedScenario[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveScenario(state: ScenarioState, name?: string): SavedScenario {
  const scenarios = loadSavedScenarios()
  const saved: SavedScenario = {
    ...state,
    id: crypto.randomUUID(),
    name: name?.trim() || state.name || 'Untitled Scenario',
    savedAt: new Date().toISOString(),
  }
  scenarios.unshift(saved)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(scenarios))
  return saved
}

export function deleteScenario(id: string): void {
  const scenarios = loadSavedScenarios().filter((s) => s.id !== id)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(scenarios))
}

export function getScenarioById(id: string): SavedScenario | undefined {
  return loadSavedScenarios().find((s) => s.id === id)
}

export function updateScenarioName(id: string, name: string): void {
  const scenarios = loadSavedScenarios().map((s) =>
    s.id === id ? { ...s, name: name.trim() || s.name } : s,
  )
  localStorage.setItem(STORAGE_KEY, JSON.stringify(scenarios))
}
