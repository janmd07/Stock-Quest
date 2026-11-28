import { DEMO_STOCKS, type StockItem } from '@/data/stocks'
import type {
  AllocationItem,
  CrisisScenario,
  MissionEvaluationResult,
  PortfolioRescueScenario,
  RiskDetectiveScenario,
  StrategyDecisionScenario,
  StrategyMission,
} from './types'

// Map of stock symbols to sector and beta
const STOCK_MAP: Record<string, StockItem> = DEMO_STOCKS.reduce(
  (acc, stock) => {
    acc[stock.symbol] = stock
    return acc
  },
  {} as Record<string, StockItem>,
)

// Approximate betas for risk calculations
const STOCK_BETAS: Record<string, number> = {
  NVDA: 1.85,
  AMD: 1.75,
  TSLA: 1.95,
  AAPL: 1.15,
  MSFT: 1.1,
  GOOGL: 1.18,
  AMZN: 1.25,
  JNJ: 0.55,
  LLY: 0.65,
  UNH: 0.7,
  JPM: 1.05,
  BAC: 1.15,
  XOM: 0.85,
  CVX: 0.88,
  CAT: 1.12,
  PG: 0.52,
  KO: 0.54,
}

/**
 * Calculates a normalized diversification score (0-100) based on modified Herfindahl index.
 */
export function calculateDiversificationScore(allocations: AllocationItem[], cashPct: number): number {
  if (allocations.length === 0) return 0
  const activeItems = allocations.filter((a) => a.percentage > 0)
  if (activeItems.length === 0) return 0

  // HHI calculation
  let sumSquared = Math.pow(cashPct, 2)
  for (const item of activeItems) {
    sumSquared += Math.pow(item.percentage, 2)
  }

  // 1 stock 100% -> sumSquared = 10,000 -> score ~ 0
  // 5 stocks 20% -> sumSquared = 2,000 -> score ~ 80
  // 10 stocks 10% -> sumSquared = 1,000 -> score ~ 95
  const rawScore = 100 - (sumSquared - 1000) / 90
  const countBonus = Math.min(20, activeItems.length * 4)
  const finalScore = Math.max(0, Math.min(100, Math.round(rawScore * 0.8 + countBonus)))
  return finalScore
}

/**
 * Calculates sector breakdown percentages for a given set of allocations.
 */
export function calculateSectorBreakdown(allocations: AllocationItem[]): Record<string, number> {
  const sectors: Record<string, number> = {}
  for (const item of allocations) {
    if (item.percentage <= 0) continue
    const stock = STOCK_MAP[item.symbol]
    const sec = stock?.sector || 'Other'
    sectors[sec] = (sectors[sec] || 0) + item.percentage
  }
  return sectors
}

/**
 * Calculates weighted portfolio beta.
 */
export function calculateWeightedBeta(allocations: AllocationItem[], cashPct: number): number {
  let weightedBeta = 0
  for (const item of allocations) {
    const beta = STOCK_BETAS[item.symbol] || 1.0
    weightedBeta += (beta * item.percentage) / 100
  }
  // Cash has beta 0.0
  weightedBeta += (0.0 * cashPct) / 100
  return Math.round(weightedBeta * 100) / 100
}

/**
 * Evaluates Category A: Portfolio Rescue
 */
export function evaluatePortfolioRescue(
  mission: StrategyMission,
  userAllocations: AllocationItem[],
  userCashPct: number,
): MissionEvaluationResult {
  const scenario = mission.rescueData as PortfolioRescueScenario
  const feedback: string[] = []
  let accuracyScore = 40
  let riskScore = 25
  let diversificationScore = 25
  let objectiveScore = 10

  const activeAllocations = userAllocations.filter((a) => a.percentage > 0)
  const totalStockPct = activeAllocations.reduce((acc, curr) => acc + curr.percentage, 0)
  const totalSum = totalStockPct + userCashPct

  // 1. Total allocation check (must equal 100%)
  if (Math.abs(totalSum - 100) > 0.5) {
    accuracyScore -= 20
    feedback.push(`Total allocation (${Math.round(totalSum)}%) does not equal 100%.`)
  }

  // 2. Minimum distinct stocks check
  const minDistinct = scenario.constraints.minDistinctStocks || 5
  if (activeAllocations.length < minDistinct) {
    accuracyScore -= 15
    feedback.push(`Contains ${activeAllocations.length} stocks; mission requires at least ${minDistinct} distinct stocks.`)
  } else {
    feedback.push(`✓ Satisfies minimum ${minDistinct} distinct stocks constraint.`)
  }

  // 3. Max single stock cap
  const maxSingle = scenario.constraints.maxSingleStockPct || 25
  const overAllocated = activeAllocations.filter((a) => a.percentage > maxSingle)
  if (overAllocated.length > 0) {
    const names = overAllocated.map((a) => `${a.symbol} (${a.percentage}%)`).join(', ')
    riskScore -= 15
    feedback.push(`Single-stock cap exceeded: ${names} exceeds the ${maxSingle}% limit.`)
  } else {
    feedback.push(`✓ All positions strictly honor the ≤${maxSingle}% single-stock ceiling.`)
  }

  // 4. Sector concentration checks
  const sectorBreakdown = calculateSectorBreakdown(activeAllocations)
  if (scenario.constraints.maxSectorPct) {
    for (const [sec, maxCap] of Object.entries(scenario.constraints.maxSectorPct)) {
      const currentSecPct = sectorBreakdown[sec] || 0
      if (currentSecPct > maxCap) {
        diversificationScore -= 15
        feedback.push(`Sector exposure warning: ${sec} is ${Math.round(currentSecPct)}%, exceeding the ${maxCap}% cap.`)
      } else {
        feedback.push(`✓ Sector exposure for ${sec} (${Math.round(currentSecPct)}%) within the ${maxCap}% cap.`)
      }
    }
  }

  // 5. Cash boundaries check
  if (scenario.constraints.minCashPct !== undefined && userCashPct < scenario.constraints.minCashPct) {
    riskScore -= 10
    feedback.push(`Cash reserve too low: ${Math.round(userCashPct)}% is under the ${scenario.constraints.minCashPct}% minimum.`)
  }
  if (scenario.constraints.maxCashPct !== undefined && userCashPct > scenario.constraints.maxCashPct) {
    accuracyScore -= 10
    feedback.push(`Cash drag: ${Math.round(userCashPct)}% exceeds the ${scenario.constraints.maxCashPct}% max cash limit.`)
  }

  // 6. Diversification Score check
  const divScore = calculateDiversificationScore(activeAllocations, userCashPct)
  const targetDiv = scenario.constraints.minDiversificationScore || 70
  if (divScore < targetDiv) {
    diversificationScore -= 10
    feedback.push(`Diversification score is ${divScore}/100, target is at least ${targetDiv}/100.`)
  } else {
    feedback.push(`✓ Strong diversification score achieved: ${divScore}/100.`)
  }

  // 7. Weighted Beta check (if specified)
  const weightedBeta = calculateWeightedBeta(activeAllocations, userCashPct)
  if (scenario.constraints.targetBetaMax !== undefined) {
    if (weightedBeta > scenario.constraints.targetBetaMax) {
      riskScore -= 10
      feedback.push(`Portfolio Beta (${weightedBeta}) exceeds maximum allowed beta of ${scenario.constraints.targetBetaMax}.`)
    } else {
      feedback.push(`✓ Portfolio Beta successfully tamed to ${weightedBeta} (≤ ${scenario.constraints.targetBetaMax}).`)
    }
  }

  // Clamp sub-scores
  accuracyScore = Math.max(0, accuracyScore)
  riskScore = Math.max(0, riskScore)
  diversificationScore = Math.max(0, diversificationScore)

  const finalScore = accuracyScore + riskScore + diversificationScore + objectiveScore
  const passed = finalScore >= 70

  if (!passed) {
    objectiveScore = 0
  }

  const tier: 'S' | 'A' | 'B' | 'F' =
    finalScore >= 90 ? 'S' : finalScore >= 80 ? 'A' : finalScore >= 70 ? 'B' : 'F'

  return {
    missionId: mission.id,
    passed,
    finalScore,
    accuracyScore,
    riskScore,
    diversificationScore,
    objectiveScore,
    tier,
    feedback,
    details: {
      diversificationScore: divScore,
      weightedBeta,
      sectorBreakdown,
      cashPct: userCashPct,
    },
  }
}

/**
 * Evaluates Category B: Risk Detective
 */
export function evaluateRiskDetective(
  mission: StrategyMission,
  selectedSuspectId: string,
  selectedActionId: string,
): MissionEvaluationResult {
  const scenario = mission.detectiveData as RiskDetectiveScenario
  const feedback: string[] = []

  const suspect = scenario.suspects.find((s) => s.id === selectedSuspectId)
  const action = scenario.correctiveActions.find((a) => a.id === selectedActionId)

  const isSuspectCorrect = Boolean(suspect?.isPrimaryRisk)
  const isActionCorrect = Boolean(action?.isOptimal)

  let accuracyScore = 0
  let riskScore = 0
  let diversificationScore = 0
  let objectiveScore = 0

  if (isSuspectCorrect) {
    accuracyScore += 20
    riskScore += 25
    feedback.push(`✓ Correct diagnosis! You accurately identified "${suspect?.label}".`)
  } else {
    feedback.push(`✗ Incorrect diagnosis: "${suspect?.label || 'None'}" is not the primary vulnerability.`)
  }

  if (isActionCorrect) {
    accuracyScore += 20
    diversificationScore += 25
    feedback.push(`✓ Optimal prescription! "${action?.title}" addresses the underlying structural risk.`)
  } else {
    feedback.push(`✗ Sub-optimal action: "${action?.title || 'None'}" fails to effectively neutralize the core risk.`)
  }

  if (isSuspectCorrect && isActionCorrect) {
    objectiveScore = 10
  }

  const finalScore = accuracyScore + riskScore + diversificationScore + objectiveScore
  const passed = finalScore >= 70
  const tier: 'S' | 'A' | 'B' | 'F' =
    finalScore >= 90 ? 'S' : finalScore >= 80 ? 'A' : finalScore >= 70 ? 'B' : 'F'

  return {
    missionId: mission.id,
    passed,
    finalScore,
    accuracyScore,
    riskScore,
    diversificationScore,
    objectiveScore,
    tier,
    feedback,
    details: {
      explanation: scenario.educationalExplanation,
    },
  }
}

/**
 * Evaluates Category C: Market Crisis Simulator
 */
export function evaluateCrisisSimulator(
  mission: StrategyMission,
  selectedOptionId: string,
): MissionEvaluationResult {
  const scenario = mission.crisisData as CrisisScenario
  const option = scenario.strategicOptions.find((o) => o.id === selectedOptionId)
  const feedback: string[] = []

  if (!option) {
    return {
      missionId: mission.id,
      passed: false,
      finalScore: 0,
      accuracyScore: 0,
      riskScore: 0,
      diversificationScore: 0,
      objectiveScore: 0,
      tier: 'F',
      feedback: ['No strategic posture selected.'],
    }
  }

  // Calculate pre-crisis portfolio total
  const initialEquities = scenario.initialHoldings.reduce((sum, h) => sum + h.value, 0)
  const initialTotal = initialEquities + scenario.initialCash

  // 1. Calculate outcome if player held without any action (Baseline)
  let holdPostCrisisEquities = 0
  for (const h of scenario.initialHoldings) {
    const shock = scenario.marketShocks[h.sector] || 0.0
    holdPostCrisisEquities += h.value * (1 + shock)
  }
  const holdPostCrisisTotal = holdPostCrisisEquities + scenario.initialCash
  const holdDrawdownPct = Math.round(((holdPostCrisisTotal - initialTotal) / initialTotal) * 1000) / 10

  // 2. Calculate outcome with player's strategic option
  let playerPostCrisisTotal = 0
  const cashShiftAmount = initialEquities * option.cashAdjustmentPct
  const postActionCash = scenario.initialCash + cashShiftAmount
  const remainingEquitiesPool = initialEquities - cashShiftAmount

  if (option.rebalanceSector && option.rebalanceShiftPct) {
    // Rebalance a portion into the defensive sector
    const rebalanceAmount = remainingEquitiesPool * option.rebalanceShiftPct
    const otherEquitiesAmount = remainingEquitiesPool - rebalanceAmount

    const defensiveShock = scenario.marketShocks[option.rebalanceSector] || 0.0
    // Weighted shock across other initial sectors
    let otherShockWeighted = 0
    for (const h of scenario.initialHoldings) {
      const shock = scenario.marketShocks[h.sector] || 0.0
      otherShockWeighted += (shock * h.value) / initialEquities
    }

    const rebalancedDefensiveVal = rebalanceAmount * (1 + defensiveShock)
    const otherEquitiesVal = otherEquitiesAmount * (1 + otherShockWeighted)
    playerPostCrisisTotal = postActionCash + rebalancedDefensiveVal + otherEquitiesVal
  } else {
    // Simple cash shift without sector rotation
    let equitiesVal = 0
    for (const h of scenario.initialHoldings) {
      const shock = scenario.marketShocks[h.sector] || 0.0
      const shiftedValue = h.value * (1 - option.cashAdjustmentPct)
      equitiesVal += shiftedValue * (1 + shock)
    }
    playerPostCrisisTotal = postActionCash + equitiesVal
  }

  playerPostCrisisTotal = Math.round(playerPostCrisisTotal)
  const playerDrawdownPct = Math.round(((playerPostCrisisTotal - initialTotal) / initialTotal) * 1000) / 10
  const capitalPreserved = playerPostCrisisTotal - holdPostCrisisTotal

  let accuracyScore = 0
  let riskScore = 0
  let diversificationScore = 0
  let objectiveScore = 0

  if (option.isRecommended) {
    accuracyScore = 40
    riskScore = 25
    diversificationScore = 25
    objectiveScore = 10
    feedback.push(`✓ Excellent strategic posture! "${option.title}" successfully insulated your capital.`)
    feedback.push(`Preserved +$${capitalPreserved.toLocaleString()} vs passive hold (${playerDrawdownPct}% vs ${holdDrawdownPct}%).`)
  } else if (option.expectedPreservationRating === 'Moderate') {
    accuracyScore = 25
    riskScore = 20
    diversificationScore = 15
    objectiveScore = 10
    feedback.push(`Notice: "${option.title}" provided partial shelter, but incurred high opportunity costs.`)
    feedback.push(`Drawdown: ${playerDrawdownPct}% vs passive hold ${holdDrawdownPct}%.`)
  } else {
    accuracyScore = 10
    riskScore = 5
    diversificationScore = 5
    objectiveScore = 0
    feedback.push(`✗ Vulnerable posture: "${option.title}" failed to shield against the systemic shock.`)
    feedback.push(`Suffered ${playerDrawdownPct}% drawdown across the portfolio.`)
  }

  const finalScore = accuracyScore + riskScore + diversificationScore + objectiveScore
  const passed = finalScore >= 70
  const tier: 'S' | 'A' | 'B' | 'F' =
    finalScore >= 90 ? 'S' : finalScore >= 80 ? 'A' : finalScore >= 70 ? 'B' : 'F'

  return {
    missionId: mission.id,
    passed,
    finalScore,
    accuracyScore,
    riskScore,
    diversificationScore,
    objectiveScore,
    tier,
    feedback,
    details: {
      initialTotal,
      playerPostCrisisTotal,
      holdPostCrisisTotal,
      playerDrawdownPct,
      holdDrawdownPct,
      capitalPreserved,
      rationale: option.rationale,
    },
  }
}

/**
 * Evaluates Category D: Strategy Decisions
 */
export function evaluateStrategyDecision(
  mission: StrategyMission,
  selectedOptionId: string,
): MissionEvaluationResult {
  const scenario = mission.decisionData as StrategyDecisionScenario
  const option = scenario.options.find((o) => o.id === selectedOptionId)
  const feedback: string[] = []

  if (!option) {
    return {
      missionId: mission.id,
      passed: false,
      finalScore: 0,
      accuracyScore: 0,
      riskScore: 0,
      diversificationScore: 0,
      objectiveScore: 0,
      tier: 'F',
      feedback: ['No strategic decision selected.'],
    }
  }

  let accuracyScore = 0
  let riskScore = 0
  let diversificationScore = 0
  let objectiveScore = 0

  if (option.isCorrect) {
    accuracyScore = 40
    riskScore = 25
    diversificationScore = 25
    objectiveScore = 10
    feedback.push(`✓ Prudent strategic judgment!`)
    feedback.push(option.debrief)
  } else {
    accuracyScore = Math.max(5, option.scoreWeight)
    riskScore = Math.floor(option.scoreWeight * 0.4)
    diversificationScore = Math.floor(option.scoreWeight * 0.3)
    objectiveScore = 0
    feedback.push(`✗ Sub-optimal decision: ${option.tradeOff}`)
    feedback.push(option.debrief)
  }

  const finalScore = accuracyScore + riskScore + diversificationScore + objectiveScore
  const passed = finalScore >= 70
  const tier: 'S' | 'A' | 'B' | 'F' =
    finalScore >= 90 ? 'S' : finalScore >= 80 ? 'A' : finalScore >= 70 ? 'B' : 'F'

  return {
    missionId: mission.id,
    passed,
    finalScore,
    accuracyScore,
    riskScore,
    diversificationScore,
    objectiveScore,
    tier,
    feedback,
    details: {
      keyTakeaway: scenario.keyTakeaway,
    },
  }
}
