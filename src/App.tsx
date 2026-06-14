import { useMemo, useState } from 'react'
import { AppLayout } from './components/AppLayout'
import { HeroStats } from './components/HeroStats'
import { OnboardingSection } from './components/OnboardingSection'
import { ControlPanel } from './components/ControlPanel'
import { ChoicePalette } from './components/ChoicePalette'
import { TimelineChart } from './components/TimelineChart'
import { CostModal } from './components/CostModal'
import { SummaryCards } from './components/SummaryCards'
import { ChoicesList } from './components/ChoicesList'
import { AnnualSnapshotTable } from './components/AnnualSnapshotTable'
import { FinancialXRay } from './components/FinancialXRay'
import { RiskPanel } from './components/RiskPanel'
import { RecommendationPanel } from './components/RecommendationPanel'
import { ScenarioManager } from './components/ScenarioManager'
import { ScenarioComparisonPanel } from './components/ScenarioComparisonPanel'
import { GlossaryPanel } from './components/GlossaryPanel'
import { ReportPreview } from './components/ReportPreview'
import { CashflowBreakdown } from './components/CashflowBreakdown'
import { MonteCarloPanel } from './components/MonteCarloPanel'
import { ChallengeMode } from './components/ChallengeMode'
import { DragHelpAnimation } from './components/DragHelpAnimation'
import type { ChoiceType, LifeChoice, SavedScenario, ScenarioState } from './types/financial'
import { computeProjection, createDefaultScenario, mergeScenarioDefaults } from './utils/financialModel'
import { computeRiskScore } from './utils/riskEngine'
import { buildXRaySummary, generateRecommendations } from './utils/recommendationEngine'
import { compareScenarios } from './utils/scenarioComparison'
import { loadSavedScenarios } from './utils/scenarioStorage'

function App() {
  const [scenario, setScenario] = useState<ScenarioState>(() => createDefaultScenario())
  const [pendingDrop, setPendingDrop] = useState<{ type: ChoiceType; age: number } | null>(null)
  const [savedScenarios, setSavedScenarios] = useState(() => loadSavedScenarios())
  const [compareA, setCompareA] = useState('')
  const [compareB, setCompareB] = useState('')

  const projection = useMemo(() => computeProjection(scenario), [scenario])
  const risk = useMemo(() => computeRiskScore(scenario, projection), [scenario, projection])
  const recommendations = useMemo(
    () => generateRecommendations(scenario, projection),
    [scenario, projection],
  )
  const xray = useMemo(
    () => buildXRaySummary(scenario, projection, risk, recommendations),
    [scenario, projection, risk, recommendations],
  )

  const comparison = useMemo(() => {
    if (!compareA || !compareB || compareA === compareB) return null
    const a = savedScenarios.find((s) => s.id === compareA)
    const b = savedScenarios.find((s) => s.id === compareB)
    if (!a || !b) return null
    return compareScenarios(a, b)
  }, [compareA, compareB, savedScenarios])

  const updateScenario = (updates: Partial<ScenarioState>) => {
    setScenario((prev) => ({ ...prev, ...updates }))
  }

  const addChoice = (choice: Omit<LifeChoice, 'id'>) => {
    setScenario((prev) => ({
      ...prev,
      choices: [...prev.choices, { ...choice, id: crypto.randomUUID() }],
    }))
  }

  const removeChoice = (id: string) => {
    setScenario((prev) => ({
      ...prev,
      choices: prev.choices.filter((c) => c.id !== id),
    }))
  }

  const moveChoice = (id: string, age: number) => {
    setScenario((prev) => ({
      ...prev,
      choices: prev.choices.map((c) => (c.id === id ? { ...c, age } : c)),
    }))
  }

  const handleReset = () => {
    setScenario(createDefaultScenario(scenario.careerPath))
  }

  const handleLoad = (saved: SavedScenario) => {
    const { id: _id, savedAt: _savedAt, ...state } = saved
    setScenario(mergeScenarioDefaults(state))
  }

  const refreshSaved = () => setSavedScenarios(loadSavedScenarios())

  return (
    <>
      <AppLayout onPrint={() => window.print()}>
        <div id="overview" className="space-y-6">
          <div>
            <h2 className="text-2xl font-semibold text-gray-900 sm:text-3xl">
              Plan your financial life path
            </h2>
            <p className="mt-1 max-w-2xl text-sm sm:text-base" style={{ color: 'var(--color-muted)' }}>
              Model active-duty pay, spouse income, retirement pension, Social Security, Medicare
              costs, and life choices from when your career starts through age 80.
            </p>
          </div>
          <HeroStats projection={projection} risk={risk} />
          <OnboardingSection />
        </div>

        <div id="setup" className="space-y-6">
          <ControlPanel scenario={scenario} onChange={updateScenario} onReset={handleReset} />
          <CashflowBreakdown scenario={scenario} age={projection.startAge} />
        </div>

        <div id="timeline" className="space-y-6">
          <DragHelpAnimation />
          <ChoicePalette onDragStart={() => {}} />
          <div className="content-grid">
            <div className="content-main">
              <TimelineChart
                projection={projection}
                choices={scenario.choices}
                onDropChoice={(type, age) => setPendingDrop({ type, age })}
                onMoveChoice={moveChoice}
              />
            </div>
            <div className="content-aside">
              <ChoicesList
                choices={scenario.choices}
                viewMode={scenario.viewMode}
                graphStartAge={projection.startAge}
                onRemove={removeChoice}
              />
            </div>
          </div>
        </div>

        <div id="analysis" className="space-y-6">
          <MonteCarloPanel monteCarlo={projection.monteCarlo} />
          <FinancialXRay xray={xray} />
          <div className="content-grid">
            <div className="content-main space-y-6">
              <AnnualSnapshotTable projection={projection} />
            </div>
            <div className="content-aside space-y-6">
              <SummaryCards
                projection={projection}
                baseExpenses={scenario.customBaseExpenses}
                startIncome={scenario.customStartIncome}
              />
              <RiskPanel risk={risk} />
              <RecommendationPanel recommendations={recommendations.slice(0, 5)} />
            </div>
          </div>
        </div>

        <ChallengeMode scenario={scenario} onApply={setScenario} />

        <div id="scenarios" className="two-col">
          <ScenarioManager
            scenario={scenario}
            onLoad={handleLoad}
            onRefresh={refreshSaved}
            compareA={compareA}
            compareB={compareB}
            onCompareAChange={setCompareA}
            onCompareBChange={setCompareB}
            savedCount={savedScenarios.length}
          />
          <ScenarioComparisonPanel comparison={comparison} />
        </div>

        <div id="resources" className="two-col">
          <GlossaryPanel />
          <div className="card flex flex-col justify-center gap-3">
            <h2 className="card-title">Export summary</h2>
            <p className="card-desc">
              Generate a printable report with assumptions, choices, risk score, Monte Carlo range,
              and annual snapshot.
            </p>
            <button type="button" className="btn-primary w-fit" onClick={() => window.print()}>
              Generate report →
            </button>
          </div>
        </div>

        {pendingDrop && (
          <CostModal
            type={pendingDrop.type}
            age={pendingDrop.age}
            onConfirm={addChoice}
            onClose={() => setPendingDrop(null)}
          />
        )}
      </AppLayout>

      <ReportPreview
        scenario={scenario}
        projection={projection}
        risk={risk}
        recommendations={recommendations}
      />
    </>
  )
}

export default App
