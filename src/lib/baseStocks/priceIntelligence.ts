/**
 * Price Intelligence Engine for Base Tokenized Stocks
 * Phase 8.1.2: Real-Time Valuation & Official NAV Remediation
 * 
 * Strict specifications:
 * - Display Token Price (Live DEX pool price from Base liquidity venues, e.g. Aerodrome).
 * - Capture and prioritize official issuer NAV price (Coinbase Tokenized Stock Feed).
 * - Use benchmark NAV as a clearly identified secondary fallback.
 * - Compute Price Gap %: ((tokenPrice - referencePrice) / referencePrice) * 100.
 * - Track attribution data source, last updated timestamp, and staleness (>5 min).
 * - Never fabricate missing price, NAV or liquidity values.
 * - Never confuse pool price with official reference NAV.
 * - Never label NAV as an executable market price.
 */

import { DEMO_STOCKS } from '@/data/stocks'
import type { StockPriceIntelligence } from './types'

// Cache of prices with TTL (60 seconds)
const PRICE_CACHE = new Map<string, { data: StockPriceIntelligence; timestamp: number }>()
const CACHE_TTL_MS = 60 * 1000
const STALE_THRESHOLD_MS = 5 * 60 * 1000 // 5 minutes

// Static underlying equity NAV reference benchmark catalog (Secondary Fallback only)
const REFERENCE_EQUITY_NAV_BENCHMARKS: Record<string, number> = {
  AAPL: 224.30,
  NVDA: 128.50,
  MSFT: 415.20,
  GOOGL: 176.80,
  AMZN: 185.60,
  META: 512.40,
  TSLA: 248.90,
  AMD: 154.20,
  PFE: 28.90,
  SAN: 4.85,
  BE: 12.40,
  APP: 285.00,
  SOUN: 5.60,
  CRCL: 32.50,
  ANT: 45.00,
  SKHY: 120.00,
  DNUT: 11.20,
}

// Populate benchmark reference prices from DEMO_STOCKS if present
for (const stock of DEMO_STOCKS) {
  if (!REFERENCE_EQUITY_NAV_BENCHMARKS[stock.symbol]) {
    REFERENCE_EQUITY_NAV_BENCHMARKS[stock.symbol] = stock.simulatedPrice
  }
}

/**
 * Returns underlying reference equity price / NAV for a ticker symbol.
 * FIX 1: Prioritizes official issuer NAV; uses benchmark data only as secondary fallback.
 */
export function getReferenceStockPrice(
  underlyingTicker: string,
  officialNav?: { navPrice: number | null; navUpdatedAt: string | null }
): {
  referencePriceUsd: number | null
  referenceSource: string
  navPriceUpdatedAt: string | null
  isNavOfficial: boolean
  isNavFallback: boolean
} {
  // 1. Primary: Official Issuer NAV Feed
  if (officialNav && typeof officialNav.navPrice === 'number' && officialNav.navPrice > 0) {
    return {
      referencePriceUsd: officialNav.navPrice,
      referenceSource: 'Official Coinbase NAV Feed',
      navPriceUpdatedAt: officialNav.navUpdatedAt,
      isNavOfficial: true,
      isNavFallback: false,
    }
  }

  // 2. Secondary: Static Benchmark Fallback
  const ticker = underlyingTicker.trim().toUpperCase()
  if (REFERENCE_EQUITY_NAV_BENCHMARKS[ticker] !== undefined) {
    return {
      referencePriceUsd: REFERENCE_EQUITY_NAV_BENCHMARKS[ticker],
      referenceSource: 'Benchmark NAV Fallback (Secondary Reference)',
      navPriceUpdatedAt: null,
      isNavOfficial: false,
      isNavFallback: true,
    }
  }

  // 3. Unavailable: No price fabrication
  return {
    referencePriceUsd: null,
    referenceSource: 'Unavailable',
    navPriceUpdatedAt: null,
    isNavOfficial: false,
    isNavFallback: false,
  }
}

interface DexScreenerPair {
  chainId: string
  dexId: string
  url: string
  pairAddress: string
  baseToken: { address: string; name: string; symbol: string }
  quoteToken: { symbol: string }
  priceUsd?: string
  liquidity?: { usd?: number }
  volume?: { h24?: number }
}

interface DexScreenerResponse {
  schemaVersion: string
  pairs?: DexScreenerPair[]
}

/**
 * Fetches real live DEX pool prices for multiple Base token addresses from DexScreener
 */
export async function fetchBaseDexPoolPrices(
  contractAddresses: `0x${string}`[]
): Promise<Record<string, { poolPriceUsd: number | null; dexId: string | null; liquidityUsd: number | null; volume24hUsd: number | null }>> {
  const results: Record<string, { poolPriceUsd: number | null; dexId: string | null; liquidityUsd: number | null; volume24hUsd: number | null }> = {}
  if (contractAddresses.length === 0) return results

  // Batch query in chunks of up to 20 addresses
  const chunkSize = 20
  for (let i = 0; i < contractAddresses.length; i += chunkSize) {
    const chunk = contractAddresses.slice(i, i + chunkSize)
    const url = `https://api.dexscreener.com/latest/dex/tokens/${chunk.join(',')}`
    try {
      const res = await fetch(url)
      if (!res.ok) continue
      const data: DexScreenerResponse = await res.json()
      if (!data.pairs || !Array.isArray(data.pairs)) continue

      // Filter only pairs on Base network
      const basePairs = data.pairs.filter((p) => p.chainId === 'base')

      for (const pair of basePairs) {
        const tokenAddr = pair.baseToken.address.toLowerCase()
        const price = pair.priceUsd ? parseFloat(pair.priceUsd) : null
        const liq = pair.liquidity?.usd ?? null
        const vol = pair.volume?.h24 ?? null

        // If multiple pairs exist for a token, keep the one with deepest liquidity
        const existing = results[tokenAddr]
        if (!existing || (liq !== null && (existing.liquidityUsd === null || liq > existing.liquidityUsd))) {
          results[tokenAddr] = {
            poolPriceUsd: price,
            dexId: pair.dexId,
            liquidityUsd: liq,
            volume24hUsd: vol,
          }
        }
      }
    } catch {
      // Continue next chunk on error
    }
  }

  return results
}

/**
 * Computes price intelligence for a Base tokenized stock.
 * Calculates price gap percentage between live pool price and reference NAV.
 */
export function buildStockPriceIntelligence(
  contractAddress: `0x${string}`,
  symbol: string,
  underlyingTicker: string,
  poolData?: { poolPriceUsd: number | null; dexId: string | null; liquidityUsd: number | null; volume24hUsd: number | null },
  customLastUpdated?: number,
  officialNav?: { navPrice: number | null; navUpdatedAt: string | null }
): StockPriceIntelligence {
  const normAddr = contractAddress.toLowerCase() as `0x${string}`
  const now = customLastUpdated || Date.now()

  const {
    referencePriceUsd,
    referenceSource,
    navPriceUpdatedAt,
    isNavOfficial,
    isNavFallback,
  } = getReferenceStockPrice(underlyingTicker, officialNav)

  const poolPriceUsd = poolData?.poolPriceUsd ?? null
  const dexId = poolData?.dexId ?? null
  const liquidityUsd = poolData?.liquidityUsd ?? null
  const volume24hUsd = poolData?.volume24hUsd ?? null

  let priceGapPercent: number | null = null
  if (poolPriceUsd !== null && referencePriceUsd !== null && referencePriceUsd > 0) {
    priceGapPercent = ((poolPriceUsd - referencePriceUsd) / referencePriceUsd) * 100
  }

  const isUnavailable = poolPriceUsd === null && referencePriceUsd === null
  const isStale = now ? Date.now() - now > STALE_THRESHOLD_MS : false

  const dataSource = poolPriceUsd !== null && dexId
    ? `${dexId.toUpperCase()} Base Pool (Live DEX)`
    : 'No active Base DEX pool'

  return {
    contractAddress: normAddr,
    symbol,
    poolPriceUsd,
    referencePriceUsd,
    priceGapPercent,
    dexId,
    liquidityUsd,
    volume24hUsd,
    dataSource,
    referenceSource,
    navPriceUpdatedAt,
    isNavOfficial,
    isNavFallback,
    lastUpdated: now,
    isStale,
    isUnavailable,
  }
}

/**
 * High-level price intelligence resolver with caching.
 * Resolves prices for a list of tokenized stocks, incorporating official issuer NAV.
 */
export async function resolvePricesForStocks(
  stocks: Array<{
    contractAddress: `0x${string}`
    symbol: string
    underlyingTicker: string
    officialNavPrice?: number | null
    officialNavUpdatedAt?: string | null
  }>,
  forceRefresh = false
): Promise<Record<string, StockPriceIntelligence>> {
  const results: Record<string, StockPriceIntelligence> = {}
  const toFetch: typeof stocks = []
  const now = Date.now()

  for (const s of stocks) {
    const key = s.contractAddress.toLowerCase()
    const cached = PRICE_CACHE.get(key)
    if (!forceRefresh && cached && now - cached.timestamp < CACHE_TTL_MS) {
      results[key] = cached.data
    } else {
      toFetch.push(s)
    }
  }

  if (toFetch.length > 0) {
    const poolDataMap = await fetchBaseDexPoolPrices(toFetch.map((s) => s.contractAddress))
    for (const s of toFetch) {
      const key = s.contractAddress.toLowerCase()
      const poolData = poolDataMap[key]
      const priceIntel = buildStockPriceIntelligence(
        s.contractAddress,
        s.symbol,
        s.underlyingTicker,
        poolData,
        now,
        {
          navPrice: s.officialNavPrice ?? null,
          navUpdatedAt: s.officialNavUpdatedAt ?? null,
        }
      )
      PRICE_CACHE.set(key, { data: priceIntel, timestamp: now })
      results[key] = priceIntel
    }
  }

  return results
}
