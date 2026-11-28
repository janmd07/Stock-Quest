/**
 * Programmable Strategy Engine — Storage & Persistence
 * Phase 8.2: Programmable Stock Markets Track
 * 
 * Manages versioned local storage persistence for user programmable strategies.
 * Provides automatic recovery from corrupted JSON and migration fallbacks.
 */

import type { ProgrammableStrategy, StrategyRulesConfig } from './types'

export const STRATEGY_STORAGE_KEY = 'stockquest_programmable_strategies_v1'
export const STRATEGY_SCHEMA_VERSION = 1

export const DEFAULT_STRATEGY_RULES: StrategyRulesConfig = {
  maxAllocationPerAsset: 35,
  minCashReservePercent: 5,
  maxPriceGapPercent: 3.0,
  maxPermittedSlippagePercent: 0.5,
  minVerifiedLiquidityUsd: 10000,
  maxPortfolioConcentrationPercent: 70,
  rebalanceDriftThresholdPercent: 5.0,
  maxDataAgeMinutes: 10,
  allowUnmintedAssets: false,
  allowNoPoolAssets: false,
}

/**
 * Built-in default strategies using verified circulating Base Mainnet B20 assets
 */
export const DEFAULT_PROGRAMMABLE_STRATEGIES: ProgrammableStrategy[] = [
  {
    id: 'strat-base-megacap-tech',
    name: 'Base Megacap Tech Titans',
    description: 'Disciplined allocation across premier Base Mainnet tokenized tech equities with 10% cash reserve.',
    budgetUsd: 10000,
    allocations: [
      {
        contractAddress: '0x1A0941940DE457E4e9fa8eF413c9B4b8C8B196fC' as `0x${string}`, // AAPLc
        symbol: 'AAPLc',
        underlyingTicker: 'AAPL',
        name: 'Apple Inc. Tokenized Stock (Coinbase)',
        targetPercentage: 30,
        decimals: 8,
        multiplier: 1,
        isVerified: true,
        supplyStatus: 'circulating',
      },
      {
        contractAddress: '0x15638eEc67fB9bc38EbDB3B8aA319983416FcbC6' as `0x${string}`, // NVDAc
        symbol: 'NVDAc',
        underlyingTicker: 'NVDA',
        name: 'NVIDIA Corporation Tokenized Stock (Coinbase)',
        targetPercentage: 30,
        decimals: 8,
        multiplier: 1,
        isVerified: true,
        supplyStatus: 'circulating',
      },
      {
        contractAddress: '0xdDdc2B3762ae1C64070a273bFa1a17c76B66b96E' as `0x${string}`, // GOOGLc
        symbol: 'GOOGLc',
        underlyingTicker: 'GOOGL',
        name: 'Alphabet Inc. Tokenized Stock (Coinbase)',
        targetPercentage: 25,
        decimals: 8,
        multiplier: 1,
        isVerified: true,
        supplyStatus: 'circulating',
      },
      {
        contractAddress: '0x32A6f46A7aE145214ad603837e2D48Eca736c075' as `0x${string}`, // MSFTc
        symbol: 'MSFTc',
        underlyingTicker: 'MSFT',
        name: 'Microsoft Corporation Tokenized Stock (Coinbase)',
        targetPercentage: 5,
        decimals: 8,
        multiplier: 1,
        isVerified: true,
        supplyStatus: 'circulating',
      },
    ],
    rules: {
      ...DEFAULT_STRATEGY_RULES,
      minCashReservePercent: 10,
    },
    createdAt: '2026-03-20T12:00:00.000Z',
    updatedAt: '2026-03-20T12:00:00.000Z',
    version: STRATEGY_SCHEMA_VERSION,
    isDefault: true,
  },
  {
    id: 'strat-base-balanced-growth',
    name: 'Base Balanced Growth & Defensives',
    description: 'Equally balanced portfolio across tech, healthcare, and retail with strict price gap controls.',
    budgetUsd: 25000,
    allocations: [
      {
        contractAddress: '0x1A0941940DE457E4e9fa8eF413c9B4b8C8B196fC' as `0x${string}`, // AAPLc
        symbol: 'AAPLc',
        underlyingTicker: 'AAPL',
        name: 'Apple Inc. Tokenized Stock (Coinbase)',
        targetPercentage: 25,
        decimals: 8,
        multiplier: 1,
        isVerified: true,
        supplyStatus: 'circulating',
      },
      {
        contractAddress: '0x32A6f46A7aE145214ad603837e2D48Eca736c075' as `0x${string}`, // MSFTc
        symbol: 'MSFTc',
        underlyingTicker: 'MSFT',
        name: 'Microsoft Corporation Tokenized Stock (Coinbase)',
        targetPercentage: 25,
        decimals: 8,
        multiplier: 1,
        isVerified: true,
        supplyStatus: 'circulating',
      },
      {
        contractAddress: '0x15638eEc67fB9bc38EbDB3B8aA319983416FcbC6' as `0x${string}`, // NVDAc
        symbol: 'NVDAc',
        underlyingTicker: 'NVDA',
        name: 'NVIDIA Corporation Tokenized Stock (Coinbase)',
        targetPercentage: 20,
        decimals: 8,
        multiplier: 1,
        isVerified: true,
        supplyStatus: 'circulating',
      },
      {
        contractAddress: '0xdDdc2B3762ae1C64070a273bFa1a17c76B66b96E' as `0x${string}`, // GOOGLc
        symbol: 'GOOGLc',
        underlyingTicker: 'GOOGL',
        name: 'Alphabet Inc. Tokenized Stock (Coinbase)',
        targetPercentage: 20,
        decimals: 8,
        multiplier: 1,
        isVerified: true,
        supplyStatus: 'circulating',
      },
    ],
    rules: {
      ...DEFAULT_STRATEGY_RULES,
      minCashReservePercent: 10,
      maxPriceGapPercent: 2.0,
    },
    createdAt: '2026-03-21T10:00:00.000Z',
    updatedAt: '2026-03-21T10:00:00.000Z',
    version: STRATEGY_SCHEMA_VERSION,
    isDefault: true,
  },
]

interface StoredPayload {
  version: number
  strategies: ProgrammableStrategy[]
}

/**
 * Load all user strategies from local storage with recovery mechanisms
 */
export function loadStrategies(): ProgrammableStrategy[] {
  if (typeof window === 'undefined' || !window.localStorage) {
    return DEFAULT_PROGRAMMABLE_STRATEGIES
  }

  try {
    const raw = window.localStorage.getItem(STRATEGY_STORAGE_KEY)
    if (!raw) {
      saveAllStrategies(DEFAULT_PROGRAMMABLE_STRATEGIES)
      return DEFAULT_PROGRAMMABLE_STRATEGIES
    }

    const parsed = JSON.parse(raw) as Partial<StoredPayload>
    if (!parsed || !Array.isArray(parsed.strategies)) {
      console.warn('[StrategyStorage] Invalid strategies payload in storage; resetting to defaults.')
      saveAllStrategies(DEFAULT_PROGRAMMABLE_STRATEGIES)
      return DEFAULT_PROGRAMMABLE_STRATEGIES
    }

    // Validate each strategy schema
    const validStrategies = parsed.strategies.filter(s => 
      s && typeof s.id === 'string' && typeof s.name === 'string' && Array.isArray(s.allocations)
    )

    if (validStrategies.length === 0) {
      saveAllStrategies(DEFAULT_PROGRAMMABLE_STRATEGIES)
      return DEFAULT_PROGRAMMABLE_STRATEGIES
    }

    return validStrategies
  } catch (err) {
    console.error('[StrategyStorage] Corrupted storage recovered; falling back to default strategies:', err)
    return DEFAULT_PROGRAMMABLE_STRATEGIES
  }
}

/**
 * Save all strategies to local storage
 */
export function saveAllStrategies(strategies: ProgrammableStrategy[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return

  try {
    const payload: StoredPayload = {
      version: STRATEGY_SCHEMA_VERSION,
      strategies,
    }
    window.localStorage.setItem(STRATEGY_STORAGE_KEY, JSON.stringify(payload))
  } catch (err) {
    console.error('[StrategyStorage] Failed to save strategies to localStorage:', err)
  }
}

/**
 * Save or update a single strategy
 */
export function saveStrategy(strategy: ProgrammableStrategy): ProgrammableStrategy[] {
  const current = loadStrategies()
  const now = new Date().toISOString()
  const updatedStrategy: ProgrammableStrategy = {
    ...strategy,
    updatedAt: now,
    version: STRATEGY_SCHEMA_VERSION,
  }

  const existingIdx = current.findIndex(s => s.id === strategy.id)
  let updatedList: ProgrammableStrategy[]
  if (existingIdx >= 0) {
    updatedList = [...current]
    updatedList[existingIdx] = updatedStrategy
  } else {
    updatedList = [updatedStrategy, ...current]
  }

  saveAllStrategies(updatedList)
  return updatedList
}

/**
 * Delete a strategy by ID
 */
export function deleteStrategy(strategyId: string): ProgrammableStrategy[] {
  const current = loadStrategies()
  const updatedList = current.filter(s => s.id !== strategyId)
  saveAllStrategies(updatedList)
  return updatedList
}

/**
 * Duplicate a strategy with a new ID
 */
export function duplicateStrategy(strategyId: string): ProgrammableStrategy | null {
  const current = loadStrategies()
  const target = current.find(s => s.id === strategyId)
  if (!target) return null

  const duplicated: ProgrammableStrategy = {
    ...target,
    id: `strat-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`,
    name: `${target.name} (Copy)`,
    isDefault: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }

  saveStrategy(duplicated)
  return duplicated
}

/**
 * Get a single strategy by ID
 */
export function getStrategyById(strategyId: string): ProgrammableStrategy | undefined {
  const list = loadStrategies()
  return list.find(s => s.id === strategyId)
}

/**
 * Reset storage to built-in default strategies
 */
export function resetStrategiesToDefaults(): ProgrammableStrategy[] {
  saveAllStrategies(DEFAULT_PROGRAMMABLE_STRATEGIES)
  return DEFAULT_PROGRAMMABLE_STRATEGIES
}
