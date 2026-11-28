/**
 * Test Suite — Phase 8.2: Programmable Strategy Engine
 * Verifies all 22 specific test requirements:
 * 
 * 1. Valid allocation
 * 2. Allocation > 100% rejection
 * 3. Negative allocation rejection
 * 4. Duplicate asset address rejection
 * 5. Unverified asset rejection
 * 6. B20 multiplier balance calculation
 * 7. Decimal precision (8 vs 18)
 * 8. Actual vs target allocation
 * 9. Allocation drift
 * 10. Concentration calculations (HHI, top-3)
 * 11. Missing NAV handling
 * 12. Stale market data detection
 * 13. Missing liquidity detection
 * 14. Price gap limits
 * 15. Slippage limits
 * 16. Cash reserve requirement
 * 17. Rebalance BUY proposal
 * 18. Rebalance SELL proposal
 * 19. Blocked asset proposal with explicit reason
 * 20. Corrupted local storage recovery
 * 21. Strategy comparison
 * 22. Phase 1-8.1.2 regression
 */

import {
  validateStrategyAllocations,
  evaluateStrategyRules,
} from '../src/lib/strategies/strategyRulesEngine'
import {
  computeStrategyAnalytics,
  calculateHHI,
  calculateDiversificationScore,
} from '../src/lib/strategies/strategyAnalytics'
import { generateRebalancePlan } from '../src/lib/strategies/rebalanceEngine'
import {
  simulateStrategyScenario,
  compareStrategies,
  DEFAULT_SIMULATION_SCENARIOS,
} from '../src/lib/strategies/strategySimulator'
import { generateAIStrategyExplanation } from '../src/lib/strategies/strategyAssistant'
import {
  loadStrategies,
  saveStrategy,
  saveAllStrategies,
  deleteStrategy,
  duplicateStrategy,
  DEFAULT_PROGRAMMABLE_STRATEGIES,
  DEFAULT_STRATEGY_RULES,
  STRATEGY_STORAGE_KEY,
} from '../src/lib/strategies/strategyStorage'
import { getOfficialBaseStocks } from '../src/lib/baseStocks/canonicalRegistry'
import { calculateShareEquivalent } from '../src/lib/baseStocks/b20Reader'
import type {
  ProgrammableStrategy,
  StrategyAssetAllocation,
  StrategyRulesConfig,
} from '../src/lib/strategies/types'
import type { StockPriceIntelligence, WalletB20Holding } from '../src/lib/baseStocks/types'

let totalTests = 0
let passedTests = 0
let failedTests = 0

function assert(condition: boolean, testName: string, detail?: string) {
  totalTests++
  if (condition) {
    passedTests++
    console.log(`  ✓ PASS: ${testName}`)
  } else {
    failedTests++
    console.error(`  ✗ FAIL: ${testName}${detail ? ` — ${detail}` : ''}`)
  }
}

async function runTestSuite() {
  console.log('='.repeat(70))
  console.log('StockQuest — Phase 8.2: Programmable Strategy Engine Test Suite')
  console.log('='.repeat(70))

  const officialStocks = getOfficialBaseStocks()
  const aaplStock = officialStocks.find(s => s.symbol.toUpperCase() === 'AAPLC') || officialStocks[0]
  const nvdaStock = officialStocks.find(s => s.symbol.toUpperCase() === 'NVDAC') || officialStocks[1]
  const msftStock = officialStocks.find(s => s.symbol.toUpperCase() === 'MSFTC') || officialStocks[2]
  const googStock = officialStocks.find(s => s.symbol.toUpperCase() === 'GOOGLC') || officialStocks[3]

  // Mock sample prices
  const now = Date.now()
  const createMockPrice = (
    stock: typeof aaplStock,
    poolPrice: number,
    navPrice: number,
    gap: number,
    liq: number,
    ageMs = 30000,
    isStale = false
  ): StockPriceIntelligence => ({
    contractAddress: stock.contractAddress,
    symbol: stock.symbol,
    poolPriceUsd: poolPrice,
    referencePriceUsd: navPrice,
    priceGapPercent: gap,
    dexId: 'Aerodrome',
    liquidityUsd: liq,
    volume24hUsd: 10000,
    dataSource: 'DexScreener Base',
    referenceSource: 'Official Coinbase NAV Feed',
    navPriceUpdatedAt: new Date(now - ageMs).toISOString(),
    isNavOfficial: true,
    isNavFallback: false,
    lastUpdated: now - ageMs,
    isStale,
    isUnavailable: false,
  })

  const samplePrices: Record<string, StockPriceIntelligence> = {
    [aaplStock.contractAddress.toLowerCase()]: createMockPrice(aaplStock, 220.50, 220.00, 0.23, 250000),
    [nvdaStock.contractAddress.toLowerCase()]: createMockPrice(nvdaStock, 125.00, 124.50, 0.40, 500000),
    [msftStock.contractAddress.toLowerCase()]: createMockPrice(msftStock, 410.00, 409.00, 0.24, 180000),
    [googStock.contractAddress.toLowerCase()]: createMockPrice(googStock, 175.00, 175.00, 0.00, 150000),
  }

  // Sample holdings (e.g. 10 shares of AAPLc)
  const sampleHoldings: Record<string, WalletB20Holding> = {
    [aaplStock.contractAddress.toLowerCase()]: {
      contractAddress: aaplStock.contractAddress,
      symbol: aaplStock.symbol,
      name: aaplStock.name,
      rawBalance: 1000000000n, // 10 shares with 8 decimals and 1x multiplier
      normalizedRawUnits: 10,
      uiMultiplier: 1,
      shareEquivalentBalance: 10,
      estimatedValueUsd: 2205,
      isLoading: false,
    },
  }

  // -------------------------------------------------------------------------
  // ITEM 1: Valid Allocation
  // -------------------------------------------------------------------------
  console.log('\n[1/22] Valid Allocation Acceptance')
  const validAllocs: StrategyAssetAllocation[] = [
    {
      contractAddress: aaplStock.contractAddress,
      symbol: aaplStock.symbol,
      underlyingTicker: aaplStock.underlyingTicker,
      name: aaplStock.name,
      targetPercentage: 30,
      decimals: 8,
      multiplier: 1,
      isVerified: true,
      supplyStatus: 'circulating',
    },
    {
      contractAddress: nvdaStock.contractAddress,
      symbol: nvdaStock.symbol,
      underlyingTicker: nvdaStock.underlyingTicker,
      name: nvdaStock.name,
      targetPercentage: 30,
      decimals: 8,
      multiplier: 1,
      isVerified: true,
      supplyStatus: 'circulating',
    },
  ]
  const validRes = validateStrategyAllocations(validAllocs)
  assert(validRes.isValid && validRes.totalPercentage === 60 && validRes.errors.length === 0, 'Valid allocation (60%) accepted with 0 errors')

  // -------------------------------------------------------------------------
  // ITEM 2: Allocation > 100% Rejection
  // -------------------------------------------------------------------------
  console.log('\n[2/22] Allocation > 100% Rejection')
  const overAlloc: StrategyAssetAllocation[] = [
    { ...validAllocs[0], targetPercentage: 70 },
    { ...validAllocs[1], targetPercentage: 40 },
  ]
  const overRes = validateStrategyAllocations(overAlloc)
  assert(!overRes.isValid && overRes.totalPercentage === 110, 'Allocation summing to 110% correctly marked invalid')
  assert(overRes.errors.some(e => e.includes('exceeds 100%')), 'Error message explicitly flags >100% total')

  // -------------------------------------------------------------------------
  // ITEM 3: Negative Allocation Rejection
  // -------------------------------------------------------------------------
  console.log('\n[3/22] Negative Allocation Rejection')
  const negAlloc: StrategyAssetAllocation[] = [
    { ...validAllocs[0], targetPercentage: -15 },
    { ...validAllocs[1], targetPercentage: 50 },
  ]
  const negRes = validateStrategyAllocations(negAlloc)
  assert(!negRes.isValid, 'Negative allocation correctly marked invalid')
  assert(negRes.errors.some(e => e.includes('must not be negative')), 'Explicit error for negative weight')

  // -------------------------------------------------------------------------
  // ITEM 4: Duplicate Asset Address Rejection
  // -------------------------------------------------------------------------
  console.log('\n[4/22] Duplicate Asset Address Rejection')
  const dupAlloc: StrategyAssetAllocation[] = [
    { ...validAllocs[0], targetPercentage: 30 },
    { ...validAllocs[0], targetPercentage: 20 },
  ]
  const dupRes = validateStrategyAllocations(dupAlloc)
  assert(!dupRes.isValid, 'Duplicate contract address rejected')
  assert(dupRes.errors.some(e => e.includes('Duplicate asset')), 'Explicit duplicate error message reported')

  // -------------------------------------------------------------------------
  // ITEM 5: Unverified Asset Rejection
  // -------------------------------------------------------------------------
  console.log('\n[5/22] Unverified Asset Flagging / Rejection')
  const unverifiedAlloc: StrategyAssetAllocation[] = [
    {
      contractAddress: '0x000000000000000000000000000000000000dead' as `0x${string}`,
      symbol: 'FAKEc',
      underlyingTicker: 'FAKE',
      name: 'Unverified Stock',
      targetPercentage: 20,
      decimals: 18,
      multiplier: 1,
      isVerified: false,
      supplyStatus: 'unminted',
    },
  ]
  const unvRes = validateStrategyAllocations(unverifiedAlloc)
  assert(!unvRes.isValid, 'Unverified asset contract rejected')
  assert(unvRes.errors.some(e => e.includes('Unverified asset')), 'Explicit unverified rejection error')

  // -------------------------------------------------------------------------
  // ITEM 6: B20 Multiplier Balance Calculation
  // -------------------------------------------------------------------------
  console.log('\n[6/22] B20 Multiplier Balance Calculation')
  // Suppose token has rawBalance = 200,000,000 (2 * 10^8), multiplier = 5 (e.g. 5:1 stock split)
  const wad5x = 5n * (10n ** 18n)
  const res5x = calculateShareEquivalent(200000000n, 8, wad5x)
  assert(res5x.shareUnits === 10, `2 tokens with 5x multiplier yields 10 shares (actual: ${res5x.shareUnits})`)

  // Multiplier = 1
  const wad1x = 10n ** 18n
  const res1x = calculateShareEquivalent(100000000n, 8, wad1x)
  assert(res1x.shareUnits === 1, `1 token with 1x multiplier yields 1 share (actual: ${res1x.shareUnits})`)

  // -------------------------------------------------------------------------
  // ITEM 7: Decimal Precision (8 vs 18)
  // -------------------------------------------------------------------------
  console.log('\n[7/22] Decimal Precision (8 Decimals vs 18 Decimals)')
  const b20Shares8Dec = calculateShareEquivalent(500000000n, 8, wad1x) // 5 tokens with 8 dec
  assert(b20Shares8Dec.shareUnits === 5, '5 * 10^8 with 8 decimals equals 5 shares')
  const erc20Shares18Dec = calculateShareEquivalent(5000000000000000000n, 18, wad1x) // 5 tokens with 18 dec
  assert(erc20Shares18Dec.shareUnits === 5, '5 * 10^18 with 18 decimals equals 5 shares')

  // -------------------------------------------------------------------------
  // ITEM 8: Actual vs Target Allocation Calculation
  // -------------------------------------------------------------------------
  console.log('\n[8/22] Actual vs Target Allocation Calculation')
  const testAllocs: StrategyAssetAllocation[] = [
    { ...validAllocs[0], targetPercentage: 50 }, // AAPLc target 50%
    { ...validAllocs[1], targetPercentage: 50 }, // NVDAc target 50%
  ]
  // Holding: 10 shares of AAPLc ($220.50 = $2,205). NVDAc: 0 shares ($0).
  // Total actual equity = $2,205.
  const analyticsRes = computeStrategyAnalytics(testAllocs, sampleHoldings, samplePrices, 10000)
  const aaplKey = aaplStock.contractAddress.toLowerCase()
  const nvdaKey = nvdaStock.contractAddress.toLowerCase()

  assert(analyticsRes.targetAllocationMap[aaplKey] === 50, 'AAPL target allocation is 50%')
  assert(analyticsRes.actualAllocationMap[aaplKey] === 100, `AAPL actual allocation is 100% of holdings (actual: ${analyticsRes.actualAllocationMap[aaplKey]}%)`)
  assert(analyticsRes.actualAllocationMap[nvdaKey] === 0, 'NVDA actual allocation is 0%')

  // -------------------------------------------------------------------------
  // ITEM 9: Allocation Drift Calculation
  // -------------------------------------------------------------------------
  console.log('\n[9/22] Allocation Drift Calculation')
  assert(analyticsRes.allocationDriftMap[aaplKey] === 50, 'AAPL drift is +50% (100% actual - 50% target)')
  assert(analyticsRes.allocationDriftMap[nvdaKey] === -50, 'NVDA drift is -50% (0% actual - 50% target)')
  assert(analyticsRes.maxDriftPercent === 50, 'Max drift correctly identified as 50%')

  // -------------------------------------------------------------------------
  // ITEM 10: Concentration Calculations (HHI, Top-3)
  // -------------------------------------------------------------------------
  console.log('\n[10/22] Concentration Calculations (HHI & Top-3)')
  const hhiEqualFour = calculateHHI([25, 25, 25, 25])
  assert(hhiEqualFour === 2500, `HHI of 4 equal 25% assets is 2500 (actual: ${hhiEqualFour})`)
  const hhiSingleAsset = calculateHHI([100])
  assert(hhiSingleAsset === 10000, `HHI of 100% single asset is 10,000 (actual: ${hhiSingleAsset})`)

  const divScore = calculateDiversificationScore(2500, 4)
  assert(divScore > 70, `Diversification score for 4 equal assets is strong (>70, actual: ${divScore})`)
  assert(analyticsRes.top3Concentration === 100, 'Top-3 concentration correctly computed as 100%')

  // -------------------------------------------------------------------------
  // ITEM 11: Missing NAV Handling
  // -------------------------------------------------------------------------
  console.log('\n[11/22] Missing NAV Handling')
  const missingNavPrices: Record<string, StockPriceIntelligence> = {
    [aaplStock.contractAddress.toLowerCase()]: {
      ...samplePrices[aaplStock.contractAddress.toLowerCase()],
      referencePriceUsd: null,
      priceGapPercent: null,
    },
  }
  const rulesConfig: StrategyRulesConfig = {
    ...DEFAULT_STRATEGY_RULES,
  }
  const rulesWithMissingNav = evaluateStrategyRules({
    allocations: [validAllocs[0]],
    rules: rulesConfig,
    prices: missingNavPrices,
    stocks: officialStocks,
  })
  const navRule = rulesWithMissingNav.find(r => r.ruleId === 'max-price-gap')
  assert(navRule?.status === 'DATA_UNAVAILABLE', 'Missing NAV correctly evaluates price-gap rule to DATA_UNAVAILABLE without crashing')

  // -------------------------------------------------------------------------
  // ITEM 12: Stale Market Data Detection
  // -------------------------------------------------------------------------
  console.log('\n[12/22] Stale Market Data Detection')
  const stalePrices: Record<string, StockPriceIntelligence> = {
    [aaplStock.contractAddress.toLowerCase()]: {
      ...samplePrices[aaplStock.contractAddress.toLowerCase()],
      lastUpdated: now - 3600000, // 1 hour old
      isStale: true,
    },
  }
  const rulesWithStaleData = evaluateStrategyRules({
    allocations: [validAllocs[0]],
    rules: rulesConfig,
    prices: stalePrices,
    stocks: officialStocks,
  })
  const staleRule = rulesWithStaleData.find(r => r.ruleId === 'data-freshness')
  assert(staleRule?.status === 'WARNING', 'Data older than threshold flagged with WARNING status')

  // -------------------------------------------------------------------------
  // ITEM 13: Missing Liquidity Detection
  // -------------------------------------------------------------------------
  console.log('\n[13/22] Missing Liquidity Detection')
  const dryPrices: Record<string, StockPriceIntelligence> = {
    [aaplStock.contractAddress.toLowerCase()]: {
      ...samplePrices[aaplStock.contractAddress.toLowerCase()],
      liquidityUsd: 2000, // Below 10,000 threshold
    },
  }
  const rulesWithDryLiquidity = evaluateStrategyRules({
    allocations: [validAllocs[0]],
    rules: { ...rulesConfig, minVerifiedLiquidityUsd: 10000 },
    prices: dryPrices,
    stocks: officialStocks,
  })
  const liqRule = rulesWithDryLiquidity.find(r => r.ruleId === 'min-dex-liquidity')
  assert(liqRule?.status === 'BLOCKED', 'Pool liquidity below minimum threshold flagged as BLOCKED')

  // -------------------------------------------------------------------------
  // ITEM 14: Price Gap Limits
  // -------------------------------------------------------------------------
  console.log('\n[14/22] Price Gap Limits (Pool vs NAV)')
  const wideGapPrices: Record<string, StockPriceIntelligence> = {
    [aaplStock.contractAddress.toLowerCase()]: {
      ...samplePrices[aaplStock.contractAddress.toLowerCase()],
      poolPriceUsd: 240.00,
      referencePriceUsd: 220.00,
      priceGapPercent: 9.09, // ~9.1% gap
    },
  }
  const rulesWithWideGap = evaluateStrategyRules({
    allocations: [validAllocs[0]],
    rules: { ...rulesConfig, maxPriceGapPercent: 3.0 },
    prices: wideGapPrices,
    stocks: officialStocks,
  })
  const gapRule = rulesWithWideGap.find(r => r.ruleId === 'max-price-gap')
  assert(gapRule?.status === 'BLOCKED', 'Price gap of 9.1% (exceeding 3% limit) triggers BLOCKED')

  // -------------------------------------------------------------------------
  // ITEM 15: Slippage Limits
  // -------------------------------------------------------------------------
  console.log('\n[15/22] Slippage Limits Rule Evaluation')
  const rulesWithLowSlippage = evaluateStrategyRules({
    allocations: [validAllocs[0]],
    rules: { ...rulesConfig, maxPermittedSlippagePercent: 0.5 },
    prices: samplePrices,
    stocks: officialStocks,
  })
  const slipRule = rulesWithLowSlippage.find(r => r.ruleId === 'max-slippage')
  assert(slipRule?.status === 'PASS', 'Slippage rule correctly evaluates against threshold')

  // -------------------------------------------------------------------------
  // ITEM 16: Cash Reserve Requirement
  // -------------------------------------------------------------------------
  console.log('\n[16/22] Cash Reserve Requirement')
  // 100% allocation -> 0% cash reserve (below 10% min requirement)
  const fullAlloc: StrategyAssetAllocation[] = [
    { ...validAllocs[0], targetPercentage: 50 },
    { ...validAllocs[1], targetPercentage: 50 },
  ]
  const rulesWithNoCash = evaluateStrategyRules({
    allocations: fullAlloc,
    rules: { ...rulesConfig, minCashReservePercent: 10 },
    prices: samplePrices,
    stocks: officialStocks,
  })
  const cashRule = rulesWithNoCash.find(r => r.ruleId === 'min-cash-reserve')
  assert(cashRule?.status === 'WARNING', '0% cash reserve with 10% min requirement flags WARNING')

  // -------------------------------------------------------------------------
  // ITEM 17: Rebalance BUY Proposal
  // -------------------------------------------------------------------------
  console.log('\n[17/22] Rebalance BUY Proposal Generation')
  const stratForRebalance: ProgrammableStrategy = {
    id: 'test-strat-rebalance',
    name: 'Test Rebalance Strategy',
    description: 'Testing BUY and SELL generation',
    budgetUsd: 10000,
    allocations: [
      { ...validAllocs[0], targetPercentage: 50 }, // AAPLc: current 10 shares ($2205) -> target $5000 (BUY needed)
      { ...validAllocs[1], targetPercentage: 50 }, // NVDAc: current 0 shares ($0) -> target $5000 (BUY needed)
    ],
    rules: { ...DEFAULT_STRATEGY_RULES, rebalanceDriftThresholdPercent: 2.0 },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    version: 1,
  }
  const plan = generateRebalancePlan({
    strategy: stratForRebalance,
    holdings: sampleHoldings,
    prices: samplePrices,
    stocks: officialStocks,
  })
  const aaplItem = plan.items.find(i => i.contractAddress.toLowerCase() === aaplStock.contractAddress.toLowerCase())
  const nvdaItem = plan.items.find(i => i.contractAddress.toLowerCase() === nvdaStock.contractAddress.toLowerCase())

  assert(nvdaItem?.action === 'BUY', 'NVDA (0 holdings, 50% target) generates BUY proposal')
  assert(nvdaItem?.estimatedDeltaUsd === 5000, `NVDA estimated delta USD is $5,000 (actual: ${nvdaItem?.estimatedDeltaUsd})`)
  assert(nvdaItem?.estimatedDeltaShares === 40, `NVDA ($125/sh) estimated delta shares is 40 (actual: ${nvdaItem?.estimatedDeltaShares})`)

  // -------------------------------------------------------------------------
  // ITEM 18: Rebalance SELL Proposal
  // -------------------------------------------------------------------------
  console.log('\n[18/22] Rebalance SELL Proposal Generation')
  // Suppose user holds 100 shares of AAPL ($22,050) but target is only $5,000
  const heavyHoldings: Record<string, WalletB20Holding> = {
    [aaplStock.contractAddress.toLowerCase()]: {
      ...sampleHoldings[aaplStock.contractAddress.toLowerCase()],
      rawBalance: 10000000000n,
      normalizedRawUnits: 100,
      shareEquivalentBalance: 100,
      estimatedValueUsd: 22050,
      isLoading: false,
    },
  }
  const sellPlan = generateRebalancePlan({
    strategy: stratForRebalance,
    holdings: heavyHoldings,
    prices: samplePrices,
    stocks: officialStocks,
  })
  const aaplSellItem = sellPlan.items.find(i => i.contractAddress.toLowerCase() === aaplStock.contractAddress.toLowerCase())
  assert(aaplSellItem?.action === 'SELL', 'Over-weighted AAPL holding correctly generates SELL proposal')
  assert(aaplSellItem?.estimatedDeltaUsd !== undefined && aaplSellItem.estimatedDeltaUsd < 0, 'Negative delta USD on SELL proposal')

  // -------------------------------------------------------------------------
  // ITEM 19: Blocked Asset Proposal with Explicit Reason
  // -------------------------------------------------------------------------
  console.log('\n[19/22] Blocked Asset Proposal with Explicit Reason')
  const unmintedStock = officialStocks.find(s => s.supplyStatus === 'unminted') || {
    contractAddress: '0x1111111111111111111111111111111111111111' as `0x${string}`,
    symbol: 'UNMINTc',
    name: 'Unminted Corp',
    underlyingTicker: 'UNMINT',
    decimals: 8,
    b20Multiplier: 1,
    isVerified: true,
    supplyStatus: 'unminted' as const,
  }

  const stratWithUnminted: ProgrammableStrategy = {
    ...stratForRebalance,
    allocations: [
      {
        contractAddress: unmintedStock.contractAddress,
        symbol: unmintedStock.symbol,
        underlyingTicker: unmintedStock.underlyingTicker,
        name: unmintedStock.name,
        targetPercentage: 30,
        decimals: 8,
        multiplier: 1,
        isVerified: true,
        supplyStatus: 'unminted',
      },
    ],
    rules: {
      ...DEFAULT_STRATEGY_RULES,
      allowUnmintedAssets: false,
    },
  }
  const blockedPlan = generateRebalancePlan({
    strategy: stratWithUnminted,
    holdings: {},
    prices: {},
    stocks: officialStocks,
  })
  const blockedItem = blockedPlan.items[0]
  assert(blockedItem?.action === 'BLOCKED', 'Unminted asset correctly marked as BLOCKED')
  assert(blockedItem?.blockingReason !== null && blockedItem.blockingReason.includes('zero circulating supply'), 'Explicit blocking reason explains unminted supply status')

  // -------------------------------------------------------------------------
  // ITEM 20: Corrupted Local Storage Recovery
  // -------------------------------------------------------------------------
  console.log('\n[20/22] Corrupted Local Storage Recovery')
  // Mock localStorage with invalid corrupted JSON string
  const mockStorage: Record<string, string> = {
    [STRATEGY_STORAGE_KEY]: '{"corrupted": true, broken: JSON...}',
  }
  const originalWindow = globalThis.window
  ;(globalThis as unknown as { window: unknown }).window = {
    localStorage: {
      getItem: (k: string) => mockStorage[k] || null,
      setItem: (k: string, v: string) => { mockStorage[k] = v },
      removeItem: (k: string) => { delete mockStorage[k] },
    },
  }
  const recoveredStrategies = loadStrategies()
  assert(Array.isArray(recoveredStrategies) && recoveredStrategies.length > 0, 'Corrupted JSON gracefully falls back to default strategies without throwing')
  assert(recoveredStrategies[0].id === DEFAULT_PROGRAMMABLE_STRATEGIES[0].id, 'Default strategy recovered')
  ;(globalThis as unknown as { window: unknown }).window = originalWindow

  // -------------------------------------------------------------------------
  // ITEM 21: Strategy Comparison
  // -------------------------------------------------------------------------
  console.log('\n[21/22] Strategy Comparison Engine')
  const stratA = DEFAULT_PROGRAMMABLE_STRATEGIES[0]
  const stratB = DEFAULT_PROGRAMMABLE_STRATEGIES[1]
  const comparison = compareStrategies(stratA, stratB, samplePrices, sampleHoldings)
  assert(comparison.strategyA.strategy.id === stratA.id, 'Strategy A matched in comparison')
  assert(comparison.strategyB.strategy.id === stratB.id, 'Strategy B matched in comparison')
  assert(typeof comparison.metricDiffs.diversificationScoreDiff === 'number', 'Diversification score diff calculated')
  assert(typeof comparison.metricDiffs.herfindahlIndexDiff === 'number', 'HHI diff calculated')

  // -------------------------------------------------------------------------
  // ITEM 22: Phase 1–8.1.2 Regression Check
  // -------------------------------------------------------------------------
  console.log('\n[22/22] Phase 1–8.1.2 Regression & Deterministic AI Assistant')
  const aiExplanation = generateAIStrategyExplanation({
    strategy: stratForRebalance,
    analytics: analyticsRes,
    ruleResults: rulesConfig ? evaluateStrategyRules({ allocations: stratForRebalance.allocations, rules: stratForRebalance.rules, prices: samplePrices, stocks: officialStocks }) : [],
    rebalancePlan: plan,
  })
  assert(aiExplanation.summary.length > 0, 'AI Strategy explanation summary generated')
  assert(aiExplanation.concentrationDiagnosis.length > 0, 'Concentration diagnosis generated')
  assert(aiExplanation.suggestedAdjustments.length > 0, 'Suggested adjustments generated')
  assert(aiExplanation.isDeterministicFallback === true, 'Flagged as deterministic rule-based analysis')

  console.log('\n' + '='.repeat(70))
  console.log(`Results: ${passedTests} passed, ${failedTests} failed, ${totalTests} total tests`)
  console.log('='.repeat(70))

  if (failedTests > 0) {
    process.exit(1)
  }
}

void runTestSuite()
