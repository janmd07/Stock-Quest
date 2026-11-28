export type MissionCategory = 'rescue' | 'detective' | 'crisis' | 'decision'
export type MissionDifficulty = 'Beginner' | 'Intermediate' | 'Advanced'

export interface AllocationItem {
  symbol: string
  percentage: number
}

// Category A: Portfolio Rescue
export interface PortfolioRescueScenario {
  initialCash: number
  totalBudget: number
  initialAllocations: AllocationItem[]
  constraints: {
    maxSingleStockPct?: number
    maxSectorPct?: { [sector: string]: number }
    minDistinctStocks?: number
    minCashPct?: number
    maxCashPct?: number
    minDiversificationScore?: number
    targetBetaMax?: number
  }
  allowedStockSymbols: string[]
  guidance: string[]
}

// Category B: Risk Detective
export interface RiskDetectiveScenario {
  portfolioDescription: string
  portfolioHoldings: {
    symbol: string
    shares: number
    value: number
    percentage: number
    sector: string
    risk: 'Low' | 'Medium' | 'High'
  }[]
  cashBalance: number
  metrics: {
    volatility: string
    beta: number
    topHoldingConcentration: number
    topSectorConcentration: number
    cashRatioPct: number
  }
  suspects: {
    id: string
    label: string
    description: string
    isPrimaryRisk: boolean
  }[]
  correctiveActions: {
    id: string
    title: string
    description: string
    isOptimal: boolean
  }[]
  educationalExplanation: string
}

// Category C: Market Crisis Simulator
export interface CrisisScenario {
  crisisTitle: string
  crisisKicker: string
  crisisDescription: string
  historicalAnalog: string
  marketShocks: {
    [sectorOrAsset: string]: number // e.g. 'Technology': -0.35, 'Cash': 0.0, 'Healthcare': +0.02
  }
  initialHoldings: {
    symbol: string
    sector: string
    value: number
    percentage: number
  }[]
  initialCash: number
  strategicOptions: {
    id: string
    title: string
    description: string
    cashAdjustmentPct: number // % of equities converted to cash
    rebalanceSector?: string // sector to shift funds to
    rebalanceShiftPct?: number
    expectedPreservationRating: 'High' | 'Moderate' | 'Poor' | 'Catastrophic'
    rationale: string
    isRecommended: boolean
  }[]
}

// Category D: Strategy Decisions
export interface StrategyDecisionScenario {
  context: string
  dilemma: string
  portfolioContext?: {
    totalValue: number
    currentStrategy: string
    riskTolerance: string
  }
  options: {
    id: string
    title: string
    summary: string
    tradeOff: string
    isCorrect: boolean
    scoreWeight: number
    debrief: string
  }[]
  keyTakeaway: string
}

// Master Mission Definition
export interface StrategyMission {
  id: string
  title: string
  subtitle: string
  description: string
  category: MissionCategory
  difficulty: MissionDifficulty
  estimatedMinutes: number
  xpReward: number
  badgeTone: 'cyan' | 'blue' | 'violet' | 'amber'

  rescueData?: PortfolioRescueScenario
  detectiveData?: RiskDetectiveScenario
  crisisData?: CrisisScenario
  decisionData?: StrategyDecisionScenario
}

// Evaluation & Scoring Output
export interface MissionEvaluationResult {
  missionId: string
  passed: boolean
  finalScore: number // 0-100
  accuracyScore: number // 0-40
  riskScore: number // 0-25
  diversificationScore: number // 0-25
  objectiveScore: number // 0-10
  tier: 'S' | 'A' | 'B' | 'F'
  feedback: string[]
  details?: Record<string, unknown>
}

// Persistent Mission Record
export interface CompletedMissionRecord {
  missionId: string
  completedAt: number
  score: number
  tier: 'S' | 'A' | 'B'
  replaysCount: number
}

// Lab Achievements
export interface LabAchievement {
  id: string
  title: string
  description: string
  iconName: string
  xpReward: number
  unlocked: boolean
  unlockedAt?: string
  progress: number // 0-100
}
