import type {
  SavedScenario,
  ScenarioComparison,
  ScenarioComparisonMetric,
} from '../types/financial'
import { formatMoney, computeProjection } from './financialModel'
import { computeRiskScore } from './riskEngine'

function compareMetric(
  label: string,
  rawA: number,
  rawB: number,
  higherIsBetter: boolean,
  formatter: (v: number) => string = formatMoney,
): ScenarioComparisonMetric {
  let winner: 'a' | 'b' | 'tie' = 'tie'
  if (rawA !== rawB) {
    if (higherIsBetter) {
      winner = rawA > rawB ? 'a' : 'b'
    } else {
      winner = rawA < rawB ? 'a' : 'b'
    }
  }

  return {
    label,
    valueA: formatter(rawA),
    valueB: formatter(rawB),
    winner,
    higherIsBetter,
  }
}

export function compareScenarios(
  scenarioA: SavedScenario,
  scenarioB: SavedScenario,
): ScenarioComparison {
  const projectionA = computeProjection(scenarioA)
  const projectionB = computeProjection(scenarioB)
  const riskA = computeRiskScore(scenarioA, projectionA)
  const riskB = computeRiskScore(scenarioB, projectionB)

  const metrics: ScenarioComparisonMetric[] = [
    compareMetric('Final projected net worth', projectionA.finalNetWorth, projectionB.finalNetWorth, true),
    compareMetric('Lifetime income', projectionA.lifetimeIncome, projectionB.lifetimeIncome, true),
    compareMetric('Lifetime expenses', projectionA.lifetimeExpenses, projectionB.lifetimeExpenses, false),
    compareMetric('Lowest monthly cashflow', projectionA.lowestMonthlyCashflow, projectionB.lowestMonthlyCashflow, true),
    compareMetric(
      'First age cashflow goes negative',
      projectionA.firstNegativeAge ?? 999,
      projectionB.firstNegativeAge ?? 999,
      true,
      (v) => (v === 999 ? 'Never' : String(v)),
    ),
    compareMetric(
      'Years with negative cashflow',
      projectionA.yearsWithNegativeCashflow,
      projectionB.yearsWithNegativeCashflow,
      false,
      (v) => String(v),
    ),
    compareMetric('Financial risk score', riskA.score, riskB.score, true, (v) => `${v}/100`),
  ]

  const aWins = metrics.filter((m) => m.winner === 'a').length
  const bWins = metrics.filter((m) => m.winner === 'b').length

  let healthier: 'a' | 'b' | 'tie' = 'tie'
  if (aWins > bWins) healthier = 'a'
  else if (bWins > aWins) healthier = 'b'
  else if (riskA.score !== riskB.score) {
    healthier = riskA.score > riskB.score ? 'a' : 'b'
  }

  return {
    scenarioA,
    scenarioB,
    projectionA,
    projectionB,
    riskA,
    riskB,
    metrics,
    healthier,
  }
}
