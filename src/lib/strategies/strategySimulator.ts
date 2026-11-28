/**
 * Programmable Strategy Engine — Strategy Simulation Engine
 * Phase 8.2: Programmable Stock Markets Track
 * 
 * Provides deterministic scenario simulations and multi-strategy comparisons.
 * Simulates market shocks, tech rallies, and liquidity squeezes on Base tokenized stocks.
 */

import type { StockPriceIntelligence, WalletB20Holding } from '../baseStocks/types'
import type { 
  ProgrammableStrategy, 
  SimulationScenario, 
  SimulationOutcome,
  StrategyAnalytics 
} from './types'
import { computeStrategyAnalytics } from './strategyAnalytics'

/**
 * Built-in standard stress testing scenarios
 */
export const DEFAULT_SIMULATION_SCENARIOS: SimulationScenario[] = [
  {
    id: 'broad-market-dip',
    name: 'Broad Market Correction (-10%)',
    description: 'Simulates a 10% broad equity market pullback with a 30% contraction in DEX pool liquidity.',
    marketShockPercent: -10,
    techSectorShockPercent: -12,
    liquidityDryingShockPercent: -30,
  },
  {
    id: 'tech-sector-surge',
    name: 'AI & Tech Rally (+15%)',
    description: 'Simulates a surge in tech and semiconductor equities (+15%) with a +20% expansion in DEX pool liquidity.',
    marketShockPercent: 5,
    techSectorShockPercent: 15,
    liquidityDryingShockPercent: 20,
  },
  {
    id: 'liquidity-squeeze',
    name: 'DEX Liquidity Squeeze (-60%)',
    description: 'Simulates severe onchain DEX pool liquidity contraction (-60%) with a modest market decline (-5%).',
    marketShockPercent: -5,
    techSectorShockPercent: -7,
    liquidityDryingShockPercent: -60,
  },
]

const TECH_SYMBOLS = new Set([
  'AAPL', 'AAPLC', 'NVDA', 'NVDAC', 'MSFT', 'MSFTC', 'GOOGL', 'GOOGLC', 
  'AMZN', 'AMZNC', 'META', 'METAC', 'TSLA', 'TSLAC', 'AMD', 'AMDC',
  'INTC', 'INTCC', 'QCOM', 'QCOMC', 'AVGO', 'AVGOC', 'ARM', 'ARMC'
])

function isTechStock(symbol: string, underlyingTicker: string): boolean {
  const s = symbol.toUpperCase().replace(/^B-/, '').replace(/C$/, '')
  const t = underlyingTicker.toUpperCase()
  return TECH_SYMBOLS.has(s) || TECH_SYMBOLS.has(t)
}

/**
 * Simulate the impact of a specific macro or liquidity scenario on a strategy
 */
export function simulateStrategyScenario(
  strategy: ProgrammableStrategy,
  scenario: SimulationScenario,
  prices: Record<string, StockPriceIntelligence>,
  holdings: Record<string, WalletB20Holding>
): SimulationOutcome {
  let initialValueUsd = 0
  let projectedValueUsd = 0
  let survivingLiquidityUsd = 0
  let atRiskAssetsCount = 0

  for (const alloc of strategy.allocations) {
    const key = alloc.contractAddress.toLowerCase()
    const priceIntel = prices[key]
    const holding = holdings[key]

    const unitPrice = priceIntel?.poolPriceUsd ?? priceIntel?.referencePriceUsd ?? 100
    const holdingShares = holding ? (holding.shareEquivalentBalance ?? 0) : 0
    const holdingVal = holdingShares * unitPrice
    const targetVal = (strategy.budgetUsd * alloc.targetPercentage) / 100

    // Use actual holding value if user has positive holdings, otherwise use strategy target value
    const baseAssetValueUsd = holdingVal > 0 ? holdingVal : targetVal
    initialValueUsd += baseAssetValueUsd

    // Determine shock percentage for this asset
    const isTech = isTechStock(alloc.symbol, alloc.underlyingTicker)
    const shockPercent = isTech ? scenario.techSectorShockPercent : scenario.marketShockPercent

    const projectedAssetVal = baseAssetValueUsd * (1 + shockPercent / 100)
    projectedValueUsd += projectedAssetVal

    // Project pool liquidity
    const currentLiquidity = priceIntel?.liquidityUsd ?? 0
    const projectedLiquidity = Math.max(0, currentLiquidity * (1 + scenario.liquidityDryingShockPercent / 100))
    survivingLiquidityUsd += projectedLiquidity

    // Check if asset becomes at risk due to low liquidity
    if (projectedLiquidity < strategy.rules.minVerifiedLiquidityUsd) {
      atRiskAssetsCount++
    }
  }

  // Account for cash reserve in total initial and projected values
  const cashReserveTarget = (strategy.budgetUsd * (strategy.rules.minCashReservePercent || 0)) / 100
  initialValueUsd += cashReserveTarget
  projectedValueUsd += cashReserveTarget // Cash retains value in USD terms

  const projectedReturnPercent = initialValueUsd > 0
    ? ((projectedValueUsd - initialValueUsd) / initialValueUsd) * 100
    : 0

  // Estimate post-shock drift
  let maxProjectedDrift = 0
  if (projectedValueUsd > 0) {
    for (const alloc of strategy.allocations) {
      const key = alloc.contractAddress.toLowerCase()
      const priceIntel = prices[key]
      const holding = holdings[key]
      const unitPrice = priceIntel?.poolPriceUsd ?? priceIntel?.referencePriceUsd ?? 100
      const holdingShares = holding ? (holding.shareEquivalentBalance ?? 0) : 0
      const baseAssetValueUsd = (holdingShares * unitPrice) > 0 
        ? holdingShares * unitPrice 
        : (strategy.budgetUsd * alloc.targetPercentage) / 100

      const isTech = isTechStock(alloc.symbol, alloc.underlyingTicker)
      const shockPercent = isTech ? scenario.techSectorShockPercent : scenario.marketShockPercent
      const projectedAssetVal = baseAssetValueUsd * (1 + shockPercent / 100)

      const projectedWeight = (projectedAssetVal / projectedValueUsd) * 100
      const drift = Math.abs(projectedWeight - alloc.targetPercentage)
      if (drift > maxProjectedDrift) {
        maxProjectedDrift = drift
      }
    }
  }

  return {
    strategyId: strategy.id,
    strategyName: strategy.name,
    scenarioId: scenario.id,
    scenarioName: scenario.name,
    initialValueUsd: Number(initialValueUsd.toFixed(2)),
    projectedValueUsd: Number(projectedValueUsd.toFixed(2)),
    projectedReturnPercent: Number(projectedReturnPercent.toFixed(2)),
    projectedDriftPercent: Number(maxProjectedDrift.toFixed(2)),
    survivingLiquidityUsd: Number(survivingLiquidityUsd.toFixed(2)),
    atRiskAssetsCount,
  }
}

export interface StrategyComparisonResult {
  strategyA: {
    strategy: ProgrammableStrategy
    analytics: StrategyAnalytics
  }
  strategyB: {
    strategy: ProgrammableStrategy
    analytics: StrategyAnalytics
  }
  metricDiffs: {
    diversificationScoreDiff: number
    herfindahlIndexDiff: number
    topAssetConcentrationDiff: number
    top3ConcentrationDiff: number
    maxDriftDiff: number
    assetCountDiff: number
  }
}

/**
 * Compare two programmable strategies side-by-side
 */
export function compareStrategies(
  strategyA: ProgrammableStrategy,
  strategyB: ProgrammableStrategy,
  prices: Record<string, StockPriceIntelligence>,
  holdings: Record<string, WalletB20Holding>
): StrategyComparisonResult {
  const analyticsA = computeStrategyAnalytics(strategyA.allocations, holdings, prices, strategyA.budgetUsd)
  const analyticsB = computeStrategyAnalytics(strategyB.allocations, holdings, prices, strategyB.budgetUsd)

  return {
    strategyA: { strategy: strategyA, analytics: analyticsA },
    strategyB: { strategy: strategyB, analytics: analyticsB },
    metricDiffs: {
      diversificationScoreDiff: analyticsB.diversificationScore - analyticsA.diversificationScore,
      herfindahlIndexDiff: analyticsB.herfindahlIndex - analyticsA.herfindahlIndex,
      topAssetConcentrationDiff: analyticsB.topAssetConcentration - analyticsA.topAssetConcentration,
      top3ConcentrationDiff: analyticsB.top3Concentration - analyticsA.top3Concentration,
      maxDriftDiff: analyticsB.maxDriftPercent - analyticsA.maxDriftPercent,
      assetCountDiff: strategyB.allocations.length - strategyA.allocations.length,
    },
  }
}
