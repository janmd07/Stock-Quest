/**
 * Portfolio Allocation Analytics Engine
 * Phase 8.2: Portfolio Allocation Analytics
 * 
 * Computes:
 * - Target asset allocation vs actual connected wallet holdings.
 * - Allocation drift per asset.
 * - Herfindahl-Hirschman Index (HHI) and diversification score (0-100).
 * - Concentration metrics (Top asset, Top 3 assets).
 * - Sector concentration when reliable sector metadata exists.
 * - Portfolio risk profiling.
 */

import { DEMO_STOCKS } from '@/data/stocks'
import type { StockPriceIntelligence, WalletB20Holding } from '../baseStocks/types'
import type { 
  PortfolioRiskLevel, 
  ProgrammableStrategy, 
  StrategyAnalytics, 
  StrategyAssetAllocation 
} from './types'

// Sector lookup table for recognizable corporate tickers
const TICKER_SECTOR_MAP: Record<string, string> = {
  AAPL: 'Technology',
  NVDA: 'Technology',
  MSFT: 'Technology',
  GOOGL: 'Technology',
  AMZN: 'Consumer',
  META: 'Technology',
  TSLA: 'Consumer',
  AMD: 'Technology',
  PFE: 'Healthcare',
  SAN: 'Financials',
  BE: 'Energy',
  APP: 'Technology',
  SOUN: 'Technology',
  CRCL: 'Financials',
  ANT: 'Technology',
  SKHY: 'Technology',
  DNUT: 'Consumer',
  LLY: 'Healthcare',
  JNJ: 'Healthcare',
  JPM: 'Financials',
  V: 'Financials',
  GS: 'Financials',
}

// Ingest sectors from DEMO_STOCKS catalog
for (const s of DEMO_STOCKS) {
  if (!TICKER_SECTOR_MAP[s.symbol]) {
    TICKER_SECTOR_MAP[s.symbol] = s.sector
  }
}

/**
 * Calculates Herfindahl-Hirschman Index (HHI) from asset percentage weights (0-100)
 */
export function calculateHHI(weights: number[]): number {
  let hhi = 0
  for (const w of weights) {
    hhi += w * w
  }
  return Math.round(hhi)
}

/**
 * Computes Diversification Score (0 to 100) based on HHI and number of assets
 */
export function calculateDiversificationScore(herfindahlIndex: number, assetCount: number): number {
  if (assetCount === 0) return 0
  const rawScore = 100 - herfindahlIndex / 100
  const countBonus = Math.min(20, assetCount * 4)
  return Math.max(10, Math.min(100, Math.round(rawScore * 0.8 + countBonus)))
}

/**
 * Calculates complete analytics for a strategy against wallet holdings and prices
 */
export function calculateStrategyAnalytics(
  strategy: ProgrammableStrategy | { allocations: StrategyAssetAllocation[]; budgetUsd?: number },
  holdings: Record<string, WalletB20Holding> = {},
  prices: Record<string, StockPriceIntelligence> = {}
): StrategyAnalytics {
  const allocations = strategy.allocations || []
  const targetAllocationMap: Record<string, number> = {}
  let totalTarget = 0

  for (const asset of allocations) {
    const key = asset.contractAddress.toLowerCase()
    targetAllocationMap[asset.symbol] = asset.targetPercentage
    targetAllocationMap[key] = asset.targetPercentage
    totalTarget += asset.targetPercentage
  }

  const targetCashPercent = Math.max(0, 100 - totalTarget)

  // 1. Calculate actual wallet portfolio valuation & weights
  let totalWalletValueUsd = 0
  const actualValuesMap: Record<string, number> = {}

  for (const asset of allocations) {
    const key = asset.contractAddress.toLowerCase()
    const h = holdings[key]
    const p = prices[key]
    
    // Support both shareEquivalentBalance (number) and raw balance normalization
    const shareEquiv = h ? (h.shareEquivalentBalance ?? Number(h.rawBalance) / 1e8) : 0
    // Support both poolPriceUsd / dexPriceUsd and referencePriceUsd / officialNavUsd
    const priceUsd = p?.poolPriceUsd ?? (p as unknown as { dexPriceUsd?: number })?.dexPriceUsd ?? p?.referencePriceUsd ?? (p as unknown as { officialNavUsd?: number })?.officialNavUsd ?? 0
    const val = shareEquiv * priceUsd
    actualValuesMap[asset.symbol] = val
    actualValuesMap[key] = val
    totalWalletValueUsd += val
  }

  const actualAllocationMap: Record<string, number> = {}
  const allocationDriftMap: Record<string, number> = {}
  let maxDriftPercent = 0

  for (const asset of allocations) {
    const sym = asset.symbol
    const key = asset.contractAddress.toLowerCase()
    const actualPercent = totalWalletValueUsd > 0
      ? ((actualValuesMap[key] || 0) / totalWalletValueUsd) * 100
      : 0

    actualAllocationMap[sym] = actualPercent
    actualAllocationMap[key] = actualPercent

    const targetPercent = targetAllocationMap[key] || 0
    const drift = actualPercent - targetPercent
    allocationDriftMap[sym] = drift
    allocationDriftMap[key] = drift

    if (Math.abs(drift) > maxDriftPercent) {
      maxDriftPercent = Math.abs(drift)
    }
  }

  const actualCashPercent = 0 // In wallet B20 holdings context, cash is held in separate tokens/ETH

  // 2. Concentration Metrics
  const assetWeights = allocations.map(a => a.targetPercentage).sort((a, b) => b - a)
  const topAssetConcentration = assetWeights[0] || 0
  const top3Concentration = assetWeights.slice(0, 3).reduce((acc, w) => acc + w, 0)

  // 3. Herfindahl-Hirschman Index (HHI)
  const herfindahlIndex = calculateHHI(assetWeights)

  // 4. Diversification Score (0 to 100)
  const diversificationScore = calculateDiversificationScore(herfindahlIndex, assetWeights.length)

  // 5. Sector Concentration
  const sectorConcentrationMap: Record<string, number> = {}
  for (const asset of allocations) {
    const sector = TICKER_SECTOR_MAP[asset.underlyingTicker] || 'Unclassified'
    sectorConcentrationMap[sector] = (sectorConcentrationMap[sector] || 0) + asset.targetPercentage
  }

  // 6. Overall Risk Level
  let overallRiskLevel: PortfolioRiskLevel = 'Moderate'
  if (topAssetConcentration > 35 || top3Concentration > 80 || diversificationScore < 40) {
    overallRiskLevel = 'High Risk'
  } else if (topAssetConcentration > 25 || diversificationScore < 60) {
    overallRiskLevel = 'Aggressive'
  } else if (diversificationScore >= 75 && targetCashPercent >= 10) {
    overallRiskLevel = 'Conservative'
  }

  return {
    targetAllocationMap,
    actualAllocationMap,
    allocationDriftMap,
    maxDriftPercent,
    targetCashPercent,
    actualCashPercent,
    topAssetConcentration,
    top3Concentration,
    herfindahlIndex,
    diversificationScore,
    sectorConcentrationMap,
    overallRiskLevel,
  }
}

/**
 * Universal alias for computeStrategyAnalytics
 */
export function computeStrategyAnalytics(
  allocationsOrStrategy: StrategyAssetAllocation[] | ProgrammableStrategy | { allocations: StrategyAssetAllocation[]; budgetUsd?: number },
  holdings: Record<string, WalletB20Holding> = {},
  prices: Record<string, StockPriceIntelligence> = {},
  budgetUsd: number = 10000
): StrategyAnalytics {
  if (Array.isArray(allocationsOrStrategy)) {
    return calculateStrategyAnalytics(
      { allocations: allocationsOrStrategy, budgetUsd },
      holdings,
      prices
    )
  }
  return calculateStrategyAnalytics(allocationsOrStrategy, holdings, prices)
}
