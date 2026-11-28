/**
 * Programmable Strategy Engine — Type Definitions
 * Phase 8.2: Programmable Stock Markets Track
 * 
 * Strict specifications:
 * - Built on genuine Base Mainnet B20 assets (Chain ID: 8453).
 * - Connected-wallet holdings use actual B20 multiplier-aware balances.
 * - Distinguishes Target Portfolio, Actual Holdings, Proposed Portfolio, and Simulation.
 * - Explicit rule validation statuses: PASS, WARNING, BLOCKED, DATA_UNAVAILABLE.
 * - Zero transaction submission or write execution in Phase 8.2.
 */

// Strict specifications:
// - Built on genuine Base Mainnet B20 assets (Chain ID: 8453).
// - Connected-wallet holdings use actual B20 multiplier-aware balances.
// - Distinguishes Target Portfolio, Actual Holdings, Proposed Portfolio, and Simulation.
// - Explicit rule validation statuses: PASS, WARNING, BLOCKED, DATA_UNAVAILABLE.
// - Zero transaction submission or write execution in Phase 8.2.

export type RuleStatus = 'PASS' | 'WARNING' | 'BLOCKED' | 'DATA_UNAVAILABLE'
export type RebalanceAction = 'BUY' | 'SELL' | 'HOLD' | 'BLOCKED'
export type PortfolioRiskLevel = 'Conservative' | 'Moderate' | 'Aggressive' | 'High Risk'

/**
 * Individual asset target allocation in a strategy
 */
export interface StrategyAssetAllocation {
  contractAddress: `0x${string}`
  symbol: string
  underlyingTicker: string
  name: string
  targetPercentage: number // 0 to 100
  decimals: number
  multiplier: number
  isVerified: boolean
  supplyStatus: 'circulating' | 'unminted'
}

/**
 * Configurable programmable strategy rules
 */
export interface StrategyRulesConfig {
  /** Maximum allocation allowed for any single asset (e.g. 35%) */
  maxAllocationPerAsset: number
  /** Minimum unallocated cash reserve percentage (e.g. 5%) */
  minCashReservePercent: number
  /** Maximum allowable gap between DEX pool price and reference NAV (e.g. 2.5%) */
  maxPriceGapPercent: number
  /** Maximum permitted estimated slippage (e.g. 0.5%) */
  maxPermittedSlippagePercent: number
  /** Minimum verified DEX pool liquidity in USD (e.g. $10,000) */
  minVerifiedLiquidityUsd: number
  /** Maximum portfolio concentration in top 3 assets (e.g. 70%) */
  maxPortfolioConcentrationPercent: number
  /** Drift threshold triggering rebalance recommendation (e.g. 5%) */
  rebalanceDriftThresholdPercent: number
  /** Maximum allowable data age in minutes before flagging stale (e.g. 5m) */
  maxDataAgeMinutes: number
  /** Whether unminted pre-mint assets are permitted in proposed execution */
  allowUnmintedAssets: boolean
  /** Whether assets lacking active Base liquidity pools are permitted */
  allowNoPoolAssets: boolean
}

/**
 * Single evaluated strategy rule outcome
 */
export interface RuleEvaluationResult {
  ruleId: string
  name: string
  status: RuleStatus
  message: string
  details?: string
  affectedAssetSymbol?: string
  currentValue?: number | string
  thresholdValue?: number | string
}

/**
 * Portfolio analytics for a programmable strategy
 */
export interface StrategyAnalytics {
  targetAllocationMap: Record<string, number>
  actualAllocationMap: Record<string, number>
  allocationDriftMap: Record<string, number>
  maxDriftPercent: number
  targetCashPercent: number
  actualCashPercent: number
  topAssetConcentration: number
  top3Concentration: number
  herfindahlIndex: number // HHI: 0 to 10,000
  diversificationScore: number // 0 to 100
  sectorConcentrationMap: Record<string, number>
  overallRiskLevel: PortfolioRiskLevel
}

/**
 * Proposed action for an asset during rebalancing
 */
export interface RebalanceProposalItem {
  contractAddress: `0x${string}`
  symbol: string
  name: string
  currentShareBalance: number
  currentValueUsd: number
  currentWeightPercent: number
  targetWeightPercent: number
  targetValueUsd: number
  action: RebalanceAction
  driftPercent: number
  estimatedDeltaUsd: number
  estimatedDeltaShares: number
  poolPriceUsd: number | null
  referenceNavUsd: number | null
  priceGapPercent: number | null
  liquidityUsd: number | null
  dataSource: string
  priceTimestamp: number
  isStale: boolean
  blockingReason: string | null
}

/**
 * Complete rebalancing preview
 */
export interface RebalancePlan {
  strategyId: string
  strategyName: string
  totalPortfolioValueUsd: number
  cashDeltaUsd: number
  items: RebalanceProposalItem[]
  allRulesPassed: boolean
  ruleResults: RuleEvaluationResult[]
  blockedItemsCount: number
  actionableItemsCount: number
  generatedAt: number
}

/**
 * Full user-defined programmable strategy configuration
 */
export interface ProgrammableStrategy {
  id: string
  name: string
  description: string
  budgetUsd: number
  allocations: StrategyAssetAllocation[]
  rules: StrategyRulesConfig
  createdAt: string
  updatedAt: string
  version: number
  isDefault?: boolean
}

/**
 * Scenario simulation parameters
 */
export interface SimulationScenario {
  id: string
  name: string
  description: string
  marketShockPercent: number // e.g. -10 for broad market dip
  techSectorShockPercent: number // e.g. +15 for tech rally
  liquidityDryingShockPercent: number // e.g. -50 for DEX pool contraction
}

/**
 * Outcome of a simulated strategy scenario
 */
export interface SimulationOutcome {
  strategyId: string
  strategyName: string
  scenarioId: string
  scenarioName: string
  initialValueUsd: number
  projectedValueUsd: number
  projectedReturnPercent: number
  projectedDriftPercent: number
  survivingLiquidityUsd: number
  atRiskAssetsCount: number
}

/**
 * AI Strategy explanation response
 */
export interface AIStrategyExplanation {
  summary: string
  concentrationDiagnosis: string
  driftAssessment: string
  liquidityAndRiskNotice: string
  suggestedAdjustments: string[]
  isDeterministicFallback: boolean
}
