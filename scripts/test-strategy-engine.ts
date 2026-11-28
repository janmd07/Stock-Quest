import assert from 'node:assert'
import { STRATEGY_MISSIONS } from '../src/lib/lab/missionsData'
import {
  calculateDiversificationScore,
  calculateSectorBreakdown,
  calculateWeightedBeta,
  evaluateCrisisSimulator,
  evaluatePortfolioRescue,
  evaluateRiskDetective,
  evaluateStrategyDecision,
} from '../src/lib/lab/evaluationEngine'
import {
  evaluateLabAchievements,
  INITIAL_LAB_ACHIEVEMENTS,
} from '../src/lib/lab/labStorage'
import type { CompletedMissionRecord } from '../src/lib/lab/types'

console.log('--- Testing StockQuest Strategy Lab Engine ---')

// 1. Verify Missions Universe
assert(STRATEGY_MISSIONS.length === 12, 'Must contain 12 missions')
const rescueMissions = STRATEGY_MISSIONS.filter((m) => m.category === 'rescue')
const detectiveMissions = STRATEGY_MISSIONS.filter((m) => m.category === 'detective')
const crisisMissions = STRATEGY_MISSIONS.filter((m) => m.category === 'crisis')
const decisionMissions = STRATEGY_MISSIONS.filter((m) => m.category === 'decision')

assert(rescueMissions.length === 3, 'Must have 3 rescue missions')
assert(detectiveMissions.length === 3, 'Must have 3 detective missions')
assert(crisisMissions.length === 3, 'Must have 3 crisis missions')
assert(decisionMissions.length === 3, 'Must have 3 decision missions')
console.log('✓ Strategy mission data catalog verified (12 missions across 4 categories)')

// 2. Test Category A: Portfolio Rescue Engine
const overexposedMission = STRATEGY_MISSIONS.find((m) => m.id === 'rescue-overexposed')!

// Initial failing state (NVDA 55%, AAPL 20%, MSFT 15%, Cash 10% -> only 3 stocks, NVDA > 25%)
const badAllocations = [
  { symbol: 'NVDA', percentage: 55 },
  { symbol: 'AAPL', percentage: 20 },
  { symbol: 'MSFT', percentage: 15 },
]
const failEval = evaluatePortfolioRescue(overexposedMission, badAllocations, 10)
assert(!failEval.passed, 'Overexposed portfolio must fail')
assert(failEval.feedback.some((f) => f.includes('Single-stock cap exceeded')), 'Must flag NVDA concentration')
assert(failEval.feedback.some((f) => f.includes('requires at least 5 distinct stocks')), 'Must flag stock count')

// Repaired balanced state (5 stocks 18% each = 90%, Cash 10% -> total 100%, max single 18%)
const goodAllocations = [
  { symbol: 'NVDA', percentage: 18 },
  { symbol: 'AAPL', percentage: 18 },
  { symbol: 'MSFT', percentage: 18 },
  { symbol: 'JNJ', percentage: 18 },
  { symbol: 'JPM', percentage: 18 },
]
const passEval = evaluatePortfolioRescue(overexposedMission, goodAllocations, 10)
assert(passEval.passed, 'Balanced portfolio must pass')
assert(passEval.finalScore >= 80, 'Score should be at least 80')
assert(passEval.tier === 'S' || passEval.tier === 'A', 'Tier must be S or A')
console.log('✓ Category A (Portfolio Rescue) constraint validation and scoring verified')

// 3. Test Diversification & Beta Math
const divScore = calculateDiversificationScore(goodAllocations, 10)
assert(divScore >= 70, 'Diversification score must be >= 70 for 5 diversified stocks')
const sectors = calculateSectorBreakdown(goodAllocations)
assert(sectors['Technology'] === 54, 'Tech should be 18*3 = 54%')
assert(sectors['Healthcare'] === 18, 'Healthcare should be 18%')
assert(sectors['Financials'] === 18, 'Financials should be 18%')

const weightedBeta = calculateWeightedBeta(goodAllocations, 10)
assert(weightedBeta > 0.8 && weightedBeta < 1.4, 'Weighted beta should be well-bounded')
console.log('✓ Portfolio math (Diversification score, Sector Breakdown, Beta) verified')

// 4. Test Category B: Risk Detective Engine
const detectiveMission = STRATEGY_MISSIONS.find((m) => m.id === 'detective-single-point')!
const rightSuspect = 'single-stock-concentration'
const rightAction = 'trim-top-rebalance'
const wrongSuspect = 'excessive-cash'

const perfectDetective = evaluateRiskDetective(detectiveMission, rightSuspect, rightAction)
assert(perfectDetective.passed, 'Correct diagnosis must pass')
assert(perfectDetective.finalScore === 100, 'Perfect diagnosis should score 100')
assert(perfectDetective.tier === 'S', 'Perfect diagnosis should achieve S-Tier')

const flawedDetective = evaluateRiskDetective(detectiveMission, wrongSuspect, rightAction)
assert(flawedDetective.finalScore < 100, 'Wrong suspect should reduce score')
console.log('✓ Category B (Risk Detective) diagnostic matching and scoring verified')

// 5. Test Category C: Market Crisis Simulator Engine
const crisisMission = STRATEGY_MISSIONS.find((m) => m.id === 'crisis-broad-correction')!
const bestCrisisOption = 'option-defensive-rotation'
const worstCrisisOption = 'option-hold-all'

const bestCrisisEval = evaluateCrisisSimulator(crisisMission, bestCrisisOption)
assert(bestCrisisEval.passed, 'Defensive rotation should pass crisis simulator')
assert(bestCrisisEval.finalScore === 100, 'Recommended strategy must score 100')
const details = bestCrisisEval.details as Record<string, number>
assert(details.capitalPreserved > 0, 'Capital preserved must be positive vs unhedged hold')

const worstCrisisEval = evaluateCrisisSimulator(crisisMission, worstCrisisOption)
assert(!worstCrisisEval.passed, 'Unhedged hold should fail during severe crisis')
console.log('✓ Category C (Market Crisis Simulator) deterministic stress outcomes verified')

// 6. Test Category D: Strategy Decisions Engine
const decisionMission = STRATEGY_MISSIONS.find((m) => m.id === 'decision-cash-reserve')!
const correctOption = 'opt-balanced-cash'
const wrongOption = 'opt-zero-cash'

const correctDecisionEval = evaluateStrategyDecision(decisionMission, correctOption)
assert(correctDecisionEval.passed, 'Correct strategy choice must pass')
assert(correctDecisionEval.finalScore === 100, 'Correct strategy choice must score 100')

const wrongDecisionEval = evaluateStrategyDecision(decisionMission, wrongOption)
assert(!wrongDecisionEval.passed, 'Wrong strategy choice must fail')
console.log('✓ Category D (Strategy Decisions) trade-off evaluation and debrief verified')

// 7. Test Strategy Lab Achievements Progression
const mockCompletedMap: Record<string, CompletedMissionRecord> = {
  'rescue-overexposed': {
    missionId: 'rescue-overexposed',
    completedAt: Date.now(),
    score: 95,
    tier: 'S',
    replaysCount: 1,
  },
  'detective-single-point': {
    missionId: 'detective-single-point',
    completedAt: Date.now(),
    score: 100,
    tier: 'S',
    replaysCount: 1,
  },
}

const { achievements } = evaluateLabAchievements(mockCompletedMap)
const firstMissionAch = achievements.find((a) => a.id === 'first-strategy-mission')!
assert(firstMissionAch.unlocked, 'First mission achievement should unlock')

const rescueAch = achievements.find((a) => a.id === 'portfolio-rescuer')!
assert(rescueAch.unlocked, 'Portfolio rescuer achievement should unlock')

const detectiveAch = achievements.find((a) => a.id === 'risk-detective')!
assert(detectiveAch.unlocked, 'Risk detective achievement should unlock')

const masterAch = achievements.find((a) => a.id === 'strategy-master')!
assert(!masterAch.unlocked, 'Strategy master should remain locked with only 2 completed')
console.log('✓ Strategy Lab achievement progression evaluator verified')

console.log('🎉 All 7 Strategy Lab Engine Test Suites Passed Successfully!')
