/**
 * Custom React Hook for Base Tokenized Stock Intelligence Engine
 * Phase 8.1.2: Data Integrity & Statistics Remediation
 */

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAccount } from 'wagmi'
import {
  BASE_MAINNET_CHAIN_ID,
  getOfficialBaseStocks,
  fetchLiveBaseStocksCatalog,
} from './canonicalRegistry'
import { baseMainnetPublicClient, batchReadWalletB20Holdings } from './b20Reader'
import { resolvePricesForStocks } from './priceIntelligence'
import type {
  BaseIntelligenceStats,
  BaseTokenizedStock,
  StockPriceIntelligence,
  WalletB20Holding,
} from './types'

export interface UseBaseStockEngineResult {
  stocks: BaseTokenizedStock[]
  filteredStocks: BaseTokenizedStock[]
  prices: Record<string, StockPriceIntelligence>
  holdings: Record<string, WalletB20Holding>
  stats: BaseIntelligenceStats
  isLoadingStocks: boolean
  isLoadingPrices: boolean
  isLoadingHoldings: boolean
  searchQuery: string
  setSearchQuery: (q: string) => void
  filterMode: 'all' | 'verified' | 'circulating' | 'has-pool' | 'has-holdings'
  setFilterMode: (mode: 'all' | 'verified' | 'circulating' | 'has-pool' | 'has-holdings') => void
  selectedStock: BaseTokenizedStock | null
  setSelectedStock: (stock: BaseTokenizedStock | null) => void
  refreshAll: () => Promise<void>
  walletChainId: number | undefined
  isWalletConnected: boolean
  isBaseMainnet: boolean
  walletAddress: `0x${string}` | undefined
  lastRefreshedAt: number
}

export function useBaseStockEngine(): UseBaseStockEngineResult {
  const { address, isConnected, chainId: walletChainId } = useAccount()
  const isBaseMainnet = walletChainId === BASE_MAINNET_CHAIN_ID

  const [stocks, setStocks] = useState<BaseTokenizedStock[]>(() => getOfficialBaseStocks())
  const [prices, setPrices] = useState<Record<string, StockPriceIntelligence>>({})
  const [holdings, setHoldings] = useState<Record<string, WalletB20Holding>>({})

  const [isLoadingStocks, setIsLoadingStocks] = useState<boolean>(true)
  const [isLoadingPrices, setIsLoadingPrices] = useState<boolean>(false)
  const [isLoadingHoldings, setIsLoadingHoldings] = useState<boolean>(false)
  const [lastRefreshedAt, setLastRefreshedAt] = useState<number>(0)

  const [searchQuery, setSearchQuery] = useState<string>('')
  const [filterMode, setFilterMode] = useState<'all' | 'verified' | 'circulating' | 'has-pool' | 'has-holdings'>('all')
  const [selectedStock, setSelectedStock] = useState<BaseTokenizedStock | null>(null)

  // 1. Initial catalog fetch
  useEffect(() => {
    let mounted = true
    void (async () => {
      try {
        const catalog = await fetchLiveBaseStocksCatalog()
        if (mounted && catalog.length > 0) {
          setStocks(catalog)
        }
      } finally {
        if (mounted) setIsLoadingStocks(false)
      }
    })()
    return () => {
      mounted = false
    }
  }, [])

  // 2. Resolve prices for all stocks (incorporating official issuer NAV)
  const loadPrices = useCallback(async (stockList: BaseTokenizedStock[], force = false) => {
    setIsLoadingPrices(true)
    try {
      const priceMap = await resolvePricesForStocks(
        stockList.map((s) => ({
          contractAddress: s.contractAddress,
          symbol: s.symbol,
          underlyingTicker: s.underlyingTicker,
          officialNavPrice: s.officialNavPrice,
          officialNavUpdatedAt: s.officialNavUpdatedAt,
        })),
        force
      )
      setPrices((prev) => ({ ...prev, ...priceMap }))
    } finally {
      setIsLoadingPrices(false)
    }
  }, [])

  useEffect(() => {
    if (stocks.length > 0) {
      const timer = setTimeout(() => {
        void loadPrices(stocks)
      }, 0)
      return () => clearTimeout(timer)
    }
  }, [stocks, loadPrices])

  // 3. Read wallet holdings if wallet is connected
  const loadHoldings = useCallback(async () => {
    if (!isConnected || !address) {
      setHoldings((prev) => (Object.keys(prev).length === 0 ? prev : {}))
      return
    }

    setIsLoadingHoldings(true)
    try {
      // Prioritize stocks that the user might have or top active stocks
      const holdingsMap = await batchReadWalletB20Holdings(
        baseMainnetPublicClient,
        stocks.slice(0, 50),
        address as `0x${string}`
      )
      setHoldings(holdingsMap)
    } catch {
      // Safe fallback on RPC error
    } finally {
      setIsLoadingHoldings(false)
    }
  }, [isConnected, address, stocks])

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadHoldings()
    }, 0)
    return () => clearTimeout(timer)
  }, [loadHoldings])

  // Refresh handler
  const refreshAll = useCallback(async () => {
    setLastRefreshedAt(Date.now())
    setIsLoadingStocks(true)
    try {
      const liveCatalog = await fetchLiveBaseStocksCatalog()
      setStocks(liveCatalog)
      await loadPrices(liveCatalog, true)
      if (isConnected && address) {
        await loadHoldings()
      }
    } finally {
      setIsLoadingStocks(false)
    }
  }, [loadPrices, loadHoldings, isConnected, address])

  // Filtered stocks computation
  const filteredStocks = useMemo(() => {
    let result = stocks

    // Search filter: symbol, name, or contract address
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase()
      result = result.filter(
        (s) =>
          s.symbol.toLowerCase().includes(q) ||
          s.underlyingTicker.toLowerCase().includes(q) ||
          s.name.toLowerCase().includes(q) ||
          s.contractAddress.toLowerCase().includes(q) ||
          s.isin.toLowerCase().includes(q)
      )
    }

    // Filter mode
    if (filterMode === 'verified') {
      result = result.filter((s) => s.isVerified)
    } else if (filterMode === 'circulating') {
      result = result.filter((s) => s.supplyStatus === 'circulating')
    } else if (filterMode === 'has-pool') {
      result = result.filter((s) => {
        const p = prices[s.contractAddress.toLowerCase()]
        return p && p.poolPriceUsd !== null && p.poolPriceUsd > 0
      })
    } else if (filterMode === 'has-holdings') {
      result = result.filter((s) => {
        const h = holdings[s.contractAddress.toLowerCase()]
        return h && h.rawBalance > 0n
      })
    }

    return result
  }, [stocks, searchQuery, filterMode, prices, holdings])

  // FIX 2: Aggregate statistics with dynamic breakdown
  const stats: BaseIntelligenceStats = useMemo(() => {
    const totalRegistered = stocks.length
    const circulatingSupplyCount = stocks.filter((s) => s.supplyStatus === 'circulating').length
    const unmintedCount = stocks.filter((s) => s.supplyStatus === 'unminted').length

    let activePoolsCount = 0
    let totalGapSum = 0
    let gapCount = 0

    for (const key of Object.keys(prices)) {
      const p = prices[key]
      if (p.poolPriceUsd !== null && p.poolPriceUsd > 0) {
        activePoolsCount++
      }
      if (p.priceGapPercent !== null) {
        totalGapSum += Math.abs(p.priceGapPercent)
        gapCount++
      }
    }

    let walletHoldingsCount = 0
    let totalWalletValueUsd = 0
    let totalShareEquivalents = 0

    for (const key of Object.keys(holdings)) {
      const h = holdings[key]
      if (h.rawBalance > 0n) {
        walletHoldingsCount++
        totalShareEquivalents += h.shareEquivalentBalance
        const price = prices[key]?.poolPriceUsd ?? prices[key]?.referencePriceUsd ?? 0
        totalWalletValueUsd += h.shareEquivalentBalance * price
      }
    }

    const averagePriceGapPercent = gapCount > 0 ? totalGapSum / gapCount : null

    return {
      totalRegistered,
      circulatingSupplyCount,
      unmintedCount,
      activePoolsCount,
      walletHoldingsCount,
      totalWalletValueUsd,
      totalShareEquivalents,
      averagePriceGapPercent,
      // Legacy backwards-compatible fields
      totalAssets: totalRegistered,
      verifiedAssets: totalRegistered,
    }
  }, [stocks, prices, holdings])

  return {
    stocks,
    filteredStocks,
    prices,
    holdings,
    stats,
    isLoadingStocks,
    isLoadingPrices,
    isLoadingHoldings,
    searchQuery,
    setSearchQuery,
    filterMode,
    setFilterMode,
    selectedStock,
    setSelectedStock,
    refreshAll,
    walletChainId,
    isWalletConnected: isConnected,
    isBaseMainnet,
    walletAddress: address as `0x${string}` | undefined,
    lastRefreshedAt,
  }
}
