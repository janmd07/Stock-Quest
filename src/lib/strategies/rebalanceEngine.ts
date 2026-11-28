/**
 * Programmable Strategy Engine — Rebalance Intelligence Engine
 * Phase 8.2: Programmable Stock Markets Track
 * 
 * Generates deterministic, read-only rebalance previews from Strategy target allocations,
 * actual connected wallet B20 holdings, live Base DEX/NAV price intelligence, and programmable rules.
 * 
 * Strict specifications:
 * - Read-only estimation; NEVER executes onchain transactions or writes.
 * - Categorizes actions: BUY, SELL, HOLD, or BLOCKED.
 * - Explicit blocking reasons: unminted supply, missing liquidity, price gap exceeded, stale data.
 * - Handles wallet disconnection gracefully by falling back to strategy budget.
 */

import type { BaseTokenizedStock, StockPriceIntelligence, WalletB20Holding } from '../baseStocks/types'
import type { 
  ProgrammableStrategy, 
  RebalancePlan, 
  RebalanceProposalItem, 
  RebalanceAction, 
  RuleEvaluationResult 
} from './types'
import { evaluateStrategyRules } from './strategyRulesEngine'

export interface RebalanceContext {
  strategy: ProgrammableStrategy
  holdings: Record<string, WalletB20Holding>
  prices: Record<string, StockPriceIntelligence>
  stocks: BaseTokenizedStock[]
}

/**
 * Generate a complete, deterministic rebalancing plan for a programmable strategy.
 */
export function generateRebalancePlan(context: RebalanceContext): RebalancePlan {
  const { strategy, holdings, prices, stocks } = context
  const now = Date.now()

  // Evaluate strategy rules first
  const ruleResults: RuleEvaluationResult[] = evaluateStrategyRules({
    allocations: strategy.allocations,
    rules: strategy.rules,
    prices,
    stocks,
  })

  const hasBlockingRule = ruleResults.some(r => r.status === 'BLOCKED')

  // Calculate current actual portfolio value from holdings
  let currentHoldingsValueUsd = 0
  const assetHoldingValues: Record<string, { shares: number; valueUsd: number }> = {}

  for (const alloc of strategy.allocations) {
    const key = alloc.contractAddress.toLowerCase()
    const holding = holdings[key]
    const priceIntel = prices[key]

    // Use DEX pool price if available, else fallback to NAV price
    const unitPrice = priceIntel?.poolPriceUsd ?? priceIntel?.referencePriceUsd ?? null
    const shares = holding ? (holding.shareEquivalentBalance ?? 0) : 0
    const valueUsd = unitPrice && unitPrice > 0 ? shares * unitPrice : 0

    assetHoldingValues[key] = { shares, valueUsd }
    currentHoldingsValueUsd += valueUsd
  }

  // Base portfolio value: Target portfolio value is based on the configured strategy budget,
  // or current holdings value if holdings already exceed the budget.
  const totalPortfolioValueUsd = Math.max(strategy.budgetUsd || 0, currentHoldingsValueUsd) || 10000

  const items: RebalanceProposalItem[] = []
  let totalDeltaUsd = 0
  let blockedCount = 0
  let actionableCount = 0

  for (const alloc of strategy.allocations) {
    const key = alloc.contractAddress.toLowerCase()
    const priceIntel = prices[key]
    const holdingVal = assetHoldingValues[key] || { shares: 0, valueUsd: 0 }

    const poolPrice = priceIntel?.poolPriceUsd ?? null
    const navPrice = priceIntel?.referencePriceUsd ?? null
    const effectivePrice = poolPrice ?? navPrice
    const priceGap = priceIntel?.priceGapPercent ?? null
    const liquidity = priceIntel?.liquidityUsd ?? null
    const dataSource = priceIntel?.dataSource ?? (poolPrice ? 'DexScreener Base' : navPrice ? 'Coinbase NAV' : 'Unavailable')
    const priceTimestamp = priceIntel?.lastUpdated ?? 0
    const isStale = priceIntel?.isStale ?? true

    // Current weight in actual portfolio
    const currentWeightPercent = totalPortfolioValueUsd > 0 
      ? (holdingVal.valueUsd / totalPortfolioValueUsd) * 100 
      : 0

    // Target USD value
    const targetWeightPercent = alloc.targetPercentage
    const targetValueUsd = (totalPortfolioValueUsd * targetWeightPercent) / 100

    // Drift
    const driftPercent = currentWeightPercent - targetWeightPercent
    const estimatedDeltaUsd = targetValueUsd - holdingVal.valueUsd

    // Check blocking criteria
    let blockingReason: string | null = null

    // 1. Unminted / zero supply check
    if (!strategy.rules.allowUnmintedAssets && alloc.supplyStatus === 'unminted') {
      blockingReason = 'Asset has zero circulating supply on Base (unminted/pre-mint).'
    }
    // 2. No active liquidity pool check
    else if (!strategy.rules.allowNoPoolAssets && (poolPrice === null || poolPrice <= 0)) {
      blockingReason = 'No active DEX liquidity pool verified on Base Mainnet.'
    }
    // 3. Liquidity below minimum threshold
    else if (liquidity !== null && liquidity < strategy.rules.minVerifiedLiquidityUsd) {
      blockingReason = `Pool liquidity ($${liquidity.toLocaleString()}) is below minimum threshold ($${strategy.rules.minVerifiedLiquidityUsd.toLocaleString()}).`
    }
    // 4. Price gap exceeds allowed ceiling
    else if (priceGap !== null && Math.abs(priceGap) > strategy.rules.maxPriceGapPercent) {
      blockingReason = `Price gap (${Math.abs(priceGap).toFixed(2)}%) exceeds maximum allowed (${strategy.rules.maxPriceGapPercent}%).`
    }
    // 5. Data staleness
    else if (priceIntel && isStale) {
      blockingReason = `Market data is stale (> ${strategy.rules.maxDataAgeMinutes}m old).`
    }
    // 6. Missing any price reference
    else if (effectivePrice === null || effectivePrice <= 0) {
      blockingReason = 'No pricing or NAV data available to calculate trade size.'
    }

    // Determine Action
    let action: RebalanceAction = 'HOLD'
    let estimatedDeltaShares = 0

    if (blockingReason !== null) {
      action = 'BLOCKED'
      blockedCount++
    } else {
      if (Math.abs(driftPercent) <= strategy.rules.rebalanceDriftThresholdPercent) {
        action = 'HOLD'
      } else if (estimatedDeltaUsd > 0) {
        action = 'BUY'
        actionableCount++
      } else if (estimatedDeltaUsd < 0) {
        action = 'SELL'
        actionableCount++
      }

      if (effectivePrice && effectivePrice > 0) {
        estimatedDeltaShares = estimatedDeltaUsd / effectivePrice
      }
      totalDeltaUsd += estimatedDeltaUsd
    }

    items.push({
      contractAddress: alloc.contractAddress,
      symbol: alloc.symbol,
      name: alloc.name,
      currentShareBalance: holdingVal.shares,
      currentValueUsd: holdingVal.valueUsd,
      currentWeightPercent: Number(currentWeightPercent.toFixed(2)),
      targetWeightPercent: Number(targetWeightPercent.toFixed(2)),
      targetValueUsd: Number(targetValueUsd.toFixed(2)),
      action,
      driftPercent: Number(driftPercent.toFixed(2)),
      estimatedDeltaUsd: Number(estimatedDeltaUsd.toFixed(2)),
      estimatedDeltaShares: Number(estimatedDeltaShares.toFixed(4)),
      poolPriceUsd: poolPrice,
      referenceNavUsd: navPrice,
      priceGapPercent: priceGap !== null ? Number(priceGap.toFixed(2)) : null,
      liquidityUsd: liquidity,
      dataSource,
      priceTimestamp,
      isStale,
      blockingReason,
    })
  }

  // Sort items: BLOCKED first, then BUY/SELL by absolute drift descending, then HOLD
  items.sort((a, b) => {
    if (a.action === 'BLOCKED' && b.action !== 'BLOCKED') return -1
    if (b.action === 'BLOCKED' && a.action !== 'BLOCKED') return 1
    return Math.abs(b.driftPercent) - Math.abs(a.driftPercent)
  })

  return {
    strategyId: strategy.id,
    strategyName: strategy.name,
    totalPortfolioValueUsd: Number(totalPortfolioValueUsd.toFixed(2)),
    cashDeltaUsd: Number(totalDeltaUsd.toFixed(2)),
    items,
    allRulesPassed: !hasBlockingRule && blockedCount === 0,
    ruleResults,
    blockedItemsCount: blockedCount,
    actionableItemsCount: actionableCount,
    generatedAt: now,
  }
}
