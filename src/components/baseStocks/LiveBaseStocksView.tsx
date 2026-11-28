/**
 * Live Base Tokenized Stock Intelligence Engine View
 * Phase 8.1.2: Data Integrity & Transparency Remediation
 * 
 * Strict specifications:
 * - Real tokenized stock data on Base Mainnet (Chain ID: 8453).
 * - Clearly distinguished from Strategy Sandbox (Simulated) and Base Sepolia (Testnet).
 * - Accurate dynamic metrics: Registered Certificates, Circulating Supply, Active Pools.
 * - Clear asset status labels: Active Pool, Circulating (No Pool), Unminted / Pre-mint.
 * - Dynamic B20 multiplier (ERC-8056) and share-equivalent balance display.
 * - Official NAV prioritized over benchmark fallbacks.
 * - Explicit regulatory disclaimers: public holdings != securities trading eligibility.
 * - Zero write operations; strictly read-only.
 */

import { useState } from 'react'
import {
  Check,
  ChevronRight,
  Copy,
  ExternalLink,
  Globe,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Wallet,
} from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { BASESCAN_BASE_URL } from '@/lib/baseStocks/canonicalRegistry'
import { useBaseStockEngine } from '@/lib/baseStocks/useBaseStockEngine'
import { AssetDetailModal } from './AssetDetailModal'

interface LiveBaseStocksViewProps {
  onReturnToDashboard?: () => void
}

export function LiveBaseStocksView({ onReturnToDashboard: _onReturnToDashboard }: LiveBaseStocksViewProps) {
  const {
    stocks,
    filteredStocks,
    prices,
    holdings,
    stats,
    isLoadingStocks,
    isLoadingPrices: _isLoadingPrices,
    isLoadingHoldings: _isLoadingHoldings,
    searchQuery,
    setSearchQuery,
    filterMode,
    setFilterMode,
    selectedStock,
    setSelectedStock,
    refreshAll,
    walletChainId,
    isWalletConnected,
    isBaseMainnet,
    walletAddress,
    lastRefreshedAt: _lastRefreshedAt,
  } = useBaseStockEngine()

  const [copiedAddr, setCopiedAddr] = useState<string | null>(null)
  const [isRefreshing, setIsRefreshing] = useState(false)

  const handleCopy = (address: string, e: React.MouseEvent) => {
    e.stopPropagation()
    navigator.clipboard.writeText(address)
    setCopiedAddr(address)
    setTimeout(() => setCopiedAddr(null), 2000)
  }

  const handleRefresh = async () => {
    setIsRefreshing(true)
    try {
      await refreshAll()
    } finally {
      setIsRefreshing(false)
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* 1. Header & Strict Demarcation Notice */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between border-b border-white/10 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="display text-2xl font-bold uppercase tracking-wide text-white">
              Live Base <span className="text-cyan-300">Tokenized Stocks</span>
            </h1>
            <Badge tone="cyan" className="mono text-[10px]">
              Base 8453
            </Badge>
            <Badge tone="blue" className="mono text-[10px]">
              Read-Only
            </Badge>
          </div>
          <p className="mt-1 text-xs text-ink-2">
            Official B20 Asset Discovery, Corporate Action Multipliers, DEX Liquidity & Official Issuer NAV.
          </p>
        </div>

        {/* Network & RPC Status Pill */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-night-950/80 px-3 py-1.5 text-xs text-ink-muted">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span className="mono text-[11px] text-white">Base Mainnet RPC</span>
            <span className="text-[10px] text-ink-muted">(ID: 8453)</span>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing || isLoadingStocks}
            className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-ink-2 hover:bg-white/10 hover:text-white transition-colors disabled:opacity-50"
            title="Refresh onchain multipliers & prices"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin text-cyan-300' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* 2. Strict Scope & Environment Demarcation Banner */}
      <div className="rounded-xl border border-cyan-400/25 bg-gradient-to-r from-brand/10 via-cyan-950/20 to-void p-4 space-y-2">
        <div className="flex items-center gap-2 text-cyan-200 text-xs font-semibold uppercase tracking-wider">
          <ShieldAlert className="h-4 w-4 text-cyan-400" />
          <span>Strict Environment Separation & Regulatory Notice</span>
        </div>
        <p className="text-[11px] text-ink-2 leading-relaxed">
          <strong className="text-white">Live Base Mainnet (8453):</strong> Surfaces real onchain B20 tokenized stock assets issued under ADGM regulation. Operates in <strong className="text-cyan-300">strictly read-only mode</strong>. Reading onchain holdings does <strong className="text-amber-300">NOT</strong> confer or imply legal securities trading eligibility. No transactions or writes are executed in Phase 8.1.
        </p>
        <div className="flex flex-wrap items-center gap-2 pt-1 font-mono text-[10px]">
          <span className="rounded bg-white/5 px-2 py-0.5 text-ink-muted border border-white/10">
            Simulated Sandbox: Unchanged
          </span>
          <span className="rounded bg-white/5 px-2 py-0.5 text-ink-muted border border-white/10">
            Base Sepolia (84532): Testnet Only
          </span>
          <span className="rounded bg-cyan-950/60 px-2 py-0.5 text-cyan-300 border border-cyan-400/30">
            Base Mainnet (8453): Verified Intelligence
          </span>
        </div>
      </div>

      {/* 3. Wallet Connection Demarcation */}
      {isWalletConnected ? (
        <div className="rounded-xl border border-white/10 bg-night-950 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-brand/30 bg-brand/10 text-brand-soft">
              <Wallet className="h-4 w-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-white">Connected Wallet:</span>
                <span className="mono text-xs text-cyan-300">
                  {walletAddress ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}` : ''}
                </span>
                {isBaseMainnet ? (
                  <Badge tone="cyan" className="text-[9px] py-0 px-1.5">
                    Base Mainnet Active
                  </Badge>
                ) : (
                  <Badge tone="amber" className="text-[9px] py-0 px-1.5">
                    Chain ID {walletChainId}
                  </Badge>
                )}
              </div>
              <p className="text-[11px] text-ink-muted">
                {isBaseMainnet
                  ? 'B20 wallet holdings and share-equivalent balances are actively read from Base Mainnet RPC.'
                  : 'Holdings reader targets Base Mainnet (8453). Switch your wallet network to Base Mainnet to inspect live balances, or continue public browsing.'}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-white/10 bg-night-950/60 p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Globe className="h-5 w-5 text-brand-soft" />
            <div>
              <span className="text-xs font-semibold text-white">Public Asset Discovery Mode</span>
              <p className="text-[11px] text-ink-muted">
                No wallet required. You are browsing the complete catalog of verified Base tokenized equities, onchain multipliers, and DEX pricing.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 4. FIX 2: Dynamic Statistics Breakdown */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Registered Certificates */}
        <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
          <span className="mono text-[10px] uppercase text-ink-muted block">Registered Certificates</span>
          <div className="mono text-2xl font-bold text-white mt-1">
            {stats.totalRegistered}
          </div>
          <span className="text-[10px] text-brand-soft">Dynamic Issuer Catalog</span>
        </div>

        {/* Circulating Supply */}
        <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
          <span className="mono text-[10px] uppercase text-ink-muted block">Circulating Supply</span>
          <div className="mono text-2xl font-bold text-cyan-300 mt-1">
            {stats.circulatingSupplyCount}
          </div>
          <span className="text-[10px] text-ink-muted">Positive Minted Units ({stats.unmintedCount} Unminted)</span>
        </div>

        {/* Active DEX Pools */}
        <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
          <span className="mono text-[10px] uppercase text-ink-muted block">Active DEX Pools</span>
          <div className="mono text-2xl font-bold text-emerald-400 mt-1">
            {stats.activePoolsCount}
          </div>
          <span className="text-[10px] text-ink-muted">Aerodrome & Uniswap DEX</span>
        </div>

        {/* Connected Wallet Holdings */}
        <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
          <span className="mono text-[10px] uppercase text-ink-muted block">Your Holdings</span>
          <div className="mono text-2xl font-bold text-white mt-1">
            {stats.walletHoldingsCount > 0
              ? `$${stats.totalWalletValueUsd.toFixed(2)}`
              : '$0.00'}
          </div>
          <span className="text-[10px] text-ink-muted">
            {stats.walletHoldingsCount} Positions ({stats.totalShareEquivalents.toFixed(2)} shares)
          </span>
        </div>
      </div>

      {/* 5. Filter & Search Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by ticker, name, or contract address (0x...)"
            className="w-full rounded-lg border border-white/10 bg-night-950 pl-9 pr-4 py-2 text-xs text-white placeholder-ink-muted focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
          />
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-white/10 bg-night-950 p-1 font-mono text-[11px]">
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className={`rounded px-2.5 py-1 transition-colors ${
              filterMode === 'all'
                ? 'bg-brand/20 text-white font-semibold'
                : 'text-ink-muted hover:text-white'
            }`}
          >
            All ({filteredStocks.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('circulating')}
            className={`rounded px-2.5 py-1 transition-colors ${
              filterMode === 'circulating'
                ? 'bg-brand/20 text-cyan-300 font-semibold'
                : 'text-ink-muted hover:text-white'
            }`}
          >
            Circulating Only ({stocks.filter((s) => s.supplyStatus === 'circulating').length})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('has-pool')}
            className={`rounded px-2.5 py-1 transition-colors ${
              filterMode === 'has-pool'
                ? 'bg-brand/20 text-emerald-300 font-semibold'
                : 'text-ink-muted hover:text-white'
            }`}
          >
            With DEX Pools ({stats.activePoolsCount})
          </button>
          {isWalletConnected && (
            <button
              type="button"
              onClick={() => setFilterMode('has-holdings')}
              className={`rounded px-2.5 py-1 transition-colors ${
                filterMode === 'has-holdings'
                  ? 'bg-emerald-950/60 text-emerald-300 font-semibold'
                  : 'text-ink-muted hover:text-white'
              }`}
            >
              My Holdings
            </button>
          )}
        </div>
      </div>

      {/* 6. Asset Discovery Table */}
      <div className="overflow-hidden rounded-xl border border-white/10 bg-night-950 shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.02] font-mono text-[10px] uppercase text-ink-muted">
                <th className="py-3 px-4">Asset</th>
                <th className="py-3 px-4">Canonical Contract</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">B20 Multiplier</th>
                <th className="py-3 px-4">DEX Pool Price</th>
                <th className="py-3 px-4">Reference NAV</th>
                <th className="py-3 px-4">Price Gap %</th>
                <th className="py-3 px-4">Your Holdings</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredStocks.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-ink-muted">
                    <p className="text-sm font-semibold text-white">No tokenized stocks found</p>
                    <p className="text-xs mt-1">Try adjusting your search query or filter settings.</p>
                  </td>
                </tr>
              ) : (
                filteredStocks.slice(0, 50).map((stock) => {
                  const p = prices[stock.contractAddress.toLowerCase()]
                  const h = holdings[stock.contractAddress.toLowerCase()]
                  const isCopied = copiedAddr === stock.contractAddress
                  const hasPool = p?.poolPriceUsd !== null && p?.poolPriceUsd !== undefined

                  return (
                    <tr
                      key={stock.contractAddress}
                      onClick={() => setSelectedStock(stock)}
                      className="group cursor-pointer hover:bg-white/[0.04] transition-colors"
                    >
                      {/* Asset */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          {stock.iconUrl ? (
                            <img
                              src={stock.iconUrl}
                              alt={stock.symbol}
                              className="h-7 w-7 rounded-lg border border-white/10 bg-white/5 object-cover shrink-0"
                              onError={(e) => {
                                ;(e.target as HTMLImageElement).style.display = 'none'
                              }}
                            />
                          ) : (
                            <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-cyan-400/30 bg-cyan-950/40 text-cyan-300 font-bold shrink-0">
                              {stock.symbol.slice(0, 2)}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-semibold text-white truncate max-w-[130px]">
                                {stock.symbol}
                              </span>
                              {stock.isVerified && (
                                <span title="Verified Official Coinbase B20 Stock" className="inline-flex shrink-0">
                                  <ShieldCheck className="h-3.5 w-3.5 text-cyan-300" />
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-ink-muted truncate block max-w-[130px]">
                              {stock.name}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Canonical Contract */}
                      <td className="py-3.5 px-4 font-mono text-[11px] text-ink-2">
                        <div className="flex items-center gap-1.5">
                          <span>
                            {stock.contractAddress.slice(0, 6)}...{stock.contractAddress.slice(-4)}
                          </span>
                          <button
                            type="button"
                            onClick={(e) => handleCopy(stock.contractAddress, e)}
                            className="rounded p-1 text-ink-muted hover:text-white transition-colors"
                            title="Copy Canonical Contract Address"
                          >
                            {isCopied ? (
                              <Check className="h-3.5 w-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                          <a
                            href={`${BASESCAN_BASE_URL}/address/${stock.contractAddress}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="rounded p-1 text-ink-muted hover:text-cyan-300 transition-colors"
                            title="View on BaseScan (Base Mainnet)"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      </td>

                      {/* FIX 3 & FIX 6: Detailed Status Label */}
                      <td className="py-3.5 px-4 font-mono text-[10px]">
                        {hasPool ? (
                          <Badge tone="cyan" className="text-[9px] py-0 px-1.5 whitespace-nowrap">
                            Active Pool
                          </Badge>
                        ) : stock.supplyStatus === 'circulating' ? (
                          <Badge tone="blue" className="text-[9px] py-0 px-1.5 whitespace-nowrap">
                            Circulating
                          </Badge>
                        ) : (
                          <Badge tone="neutral" className="text-[9px] py-0 px-1.5 whitespace-nowrap">
                            Unminted
                          </Badge>
                        )}
                      </td>

                      {/* B20 Multiplier */}
                      <td className="py-3.5 px-4 font-mono text-xs">
                        <div className="flex items-center gap-1">
                          <span className={stock.multiplier !== 1 ? 'text-cyan-300 font-semibold' : 'text-white'}>
                            {stock.multiplier.toFixed(4)}x
                          </span>
                          {stock.multiplier !== 1 && (
                            <span className="text-[9px] text-brand-soft uppercase" title="Scaled via corporate actions">
                              (scaled)
                            </span>
                          )}
                        </div>
                      </td>

                      {/* DEX Pool Price */}
                      <td className="py-3.5 px-4 font-mono text-xs text-white">
                        {p?.poolPriceUsd !== null && p?.poolPriceUsd !== undefined ? (
                          `$${p.poolPriceUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                        ) : (
                          <span className="text-ink-muted">No Pool</span>
                        )}
                      </td>

                      {/* Reference NAV */}
                      <td className="py-3.5 px-4 font-mono text-xs">
                        {p?.referencePriceUsd !== null && p?.referencePriceUsd !== undefined ? (
                          <div>
                            <span className="text-cyan-200 block">
                              ${p.referencePriceUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                            </span>
                            <span className="text-[9px] text-ink-muted block truncate max-w-[120px]" title={p.referenceSource}>
                              {p.isNavOfficial ? 'Official NAV' : 'Benchmark'}
                            </span>
                          </div>
                        ) : (
                          <span className="text-ink-muted">N/A</span>
                        )}
                      </td>

                      {/* Price Gap % */}
                      <td className="py-3.5 px-4 font-mono text-xs">
                        {p?.priceGapPercent !== null && p?.priceGapPercent !== undefined ? (
                          <span
                            className={
                              Math.abs(p.priceGapPercent) < 2
                                ? 'text-emerald-400 font-medium'
                                : Math.abs(p.priceGapPercent) < 5
                                ? 'text-amber-300 font-medium'
                                : 'text-rose-400 font-medium'
                            }
                          >
                            {p.priceGapPercent >= 0 ? '+' : ''}
                            {p.priceGapPercent.toFixed(2)}%
                          </span>
                        ) : (
                          <span className="text-ink-muted">--</span>
                        )}
                      </td>

                      {/* Your Holdings */}
                      <td className="py-3.5 px-4 font-mono text-xs">
                        {h && h.rawBalance > 0n ? (
                          <div>
                            <span className="text-emerald-400 font-semibold block">
                              {h.shareEquivalentBalance.toFixed(4)} shares
                            </span>
                            <span className="text-[10px] text-ink-muted block">
                              ({h.normalizedRawUnits.toFixed(4)} raw)
                            </span>
                          </div>
                        ) : (
                          <span className="text-ink-muted">0.00</span>
                        )}
                      </td>

                      {/* Action */}
                      <td className="py-3.5 px-4 text-right">
                        <Button
                          variant="ghost"
                          size="md"
                          className="h-7 px-2.5 text-[10px]"
                          onClick={(e) => {
                            e.stopPropagation()
                            setSelectedStock(stock)
                          }}
                        >
                          Inspect
                          <ChevronRight className="h-3 w-3" />
                        </Button>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 7. Detailed Inspector Modal */}
      <AssetDetailModal
        stock={selectedStock}
        price={selectedStock ? prices[selectedStock.contractAddress.toLowerCase()] : undefined}
        holding={selectedStock ? holdings[selectedStock.contractAddress.toLowerCase()] : undefined}
        onClose={() => setSelectedStock(null)}
      />
    </div>
  )
}
