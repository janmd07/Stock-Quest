/**
 * Non-Custodial Trading Preview & Simulation Panel
 * Phase 8.3.1: Non-Custodial Quoting & Simulation Engine
 * 
 * Strict specifications:
 * - Read-only quote comparison across Aerodrome and 0x Protocol.
 * - BigInt amount calculations and slippage bounds.
 * - 30-second TTL countdown timer with auto-invalidation.
 * - Local eth_call simulation preview.
 * - Strictly zero transaction signing or wallet submissions.
 * - Prominent notice: "Simulation only. No transaction has been signed or submitted."
 */

import { useState, useEffect, useMemo, useCallback } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Compass,
  ExternalLink,
  RefreshCw,
  ShieldCheck,
  Zap,
} from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { BASESCAN_BASE_URL } from '@/lib/baseStocks/canonicalRegistry'
import type { BaseTokenizedStock } from '@/lib/baseStocks/types'
import { fetchUnifiedQuotes } from '@/lib/execution/quoteEngine'
import { simulateQuoteTransaction, SIMULATION_DISCLAIMER } from '@/lib/execution/simulationEngine'
import type {
  ProviderQuote,
  QuoteComparisonResult,
  QuoteRequest,
  SimulationResult,
  TradeType,
} from '@/lib/execution/types'

interface TradingPreviewPanelProps {
  stocks: BaseTokenizedStock[]
  userAddress?: `0x${string}`
}

export function TradingPreviewPanel({ stocks, userAddress }: TradingPreviewPanelProps) {
  // Only display verified circulating assets
  const tradableStocks = useMemo(() => {
    return stocks.filter((s) => s.isVerified && s.supplyStatus === 'circulating')
  }, [stocks])

  const [selectedStockAddress, setSelectedStockAddress] = useState<`0x${string}`>(() => {
    const nvda = tradableStocks.find((s) => s.symbol === 'NVDAc')
    return nvda?.contractAddress || tradableStocks[0]?.contractAddress || '0x'
  })

  const [tradeType, setTradeType] = useState<TradeType>('BUY')
  const [amountInput, setAmountInput] = useState<string>('500')
  const [slippage, setSlippage] = useState<number>(0.5)

  // Quote state
  const [comparisonResult, setComparisonResult] = useState<QuoteComparisonResult | null>(null)
  const [selectedQuote, setSelectedQuote] = useState<ProviderQuote | null>(null)
  const [simulationResult, setSimulationResult] = useState<SimulationResult | null>(null)
  const [isLoadingQuote, setIsLoadingQuote] = useState<boolean>(false)
  const [isSimulating, setIsSimulating] = useState<boolean>(false)
  const [timeRemaining, setTimeRemaining] = useState<number>(30)

  const selectedStock = useMemo(() => {
    return stocks.find((s) => s.contractAddress.toLowerCase() === selectedStockAddress.toLowerCase())
  }, [stocks, selectedStockAddress])

  // Fetch Quotes
  const loadQuotes = useCallback(async () => {
    if (!selectedStockAddress || !amountInput || parseFloat(amountInput) <= 0) return

    setIsLoadingQuote(true)
    const req: QuoteRequest = {
      stockAddress: selectedStockAddress,
      tradeType,
      amountFormatted: amountInput,
      slippageTolerancePercent: slippage,
      userAddress,
    }

    try {
      const res = await fetchUnifiedQuotes(req)
      setComparisonResult(res)
      const best = res.bestQuote
      setSelectedQuote(best)
      setTimeRemaining(30)

      // Automatically simulate best quote if valid
      if (best && best.status === 'QUOTE_VALID') {
        setIsSimulating(true)
        const sim = await simulateQuoteTransaction(best, userAddress)
        setSimulationResult(sim)
        setIsSimulating(false)
      } else {
        setSimulationResult(null)
      }
    } catch {
      // Fallback
    } finally {
      setIsLoadingQuote(false)
    }
  }, [selectedStockAddress, tradeType, amountInput, slippage, userAddress])

  // Trigger load on parameter changes
  useEffect(() => {
    const timer = setTimeout(() => {
      void loadQuotes()
    }, 0)
    return () => clearTimeout(timer)
  }, [loadQuotes])

  // 30s TTL countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          // Quote expired, auto-refresh
          void loadQuotes()
          return 30
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [loadQuotes])

  return (
    <div className="space-y-6">
      {/* Simulation Disclaimer Alert */}
      <div className="p-4 bg-cyan-950/20 border border-cyan-500/30 rounded-xl flex items-start gap-3 text-xs text-cyan-200">
        <ShieldCheck className="h-4 w-4 text-cyan-400 flex-shrink-0 mt-0.5" />
        <div>
          <strong className="text-cyan-300 block mb-0.5 font-bold uppercase tracking-wider">
            Non-Custodial Quoting & Simulation Engine (Phase 8.3.1)
          </strong>
          <span>
            {SIMULATION_DISCLAIMER} Real-time pricing and liquidity are queried directly from Base Mainnet (8453) venues (Aerodrome & 0x Aggregator). 
            Token allowances and transactions are calculated with BigInt precision without executing onchain writes.
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Trade Config & Quote Request */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-ink">Trade Parameters</h3>
              <div className="flex items-center gap-1.5 bg-slate-800 p-0.5 rounded-lg border border-slate-700">
                <button
                  onClick={() => setTradeType('BUY')}
                  className={`px-3 py-1 rounded text-xs font-bold transition-all ${
                    tradeType === 'BUY'
                      ? 'bg-emerald-500 text-night-950 shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  BUY
                </button>
                <button
                  onClick={() => setTradeType('SELL')}
                  className={`px-3 py-1 rounded text-xs font-bold transition-all ${
                    tradeType === 'SELL'
                      ? 'bg-amber-500 text-night-950 shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  SELL
                </button>
              </div>
            </div>

            {/* Asset Selector */}
            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                Select Base Tokenized Stock
              </label>
              <select
                value={selectedStockAddress}
                onChange={(e) => setSelectedStockAddress(e.target.value as `0x${string}`)}
                className="w-full bg-slate-800 border border-slate-700 text-ink text-sm rounded-lg px-3 py-2 focus:ring-1 focus:ring-cyan-500 outline-none"
              >
                {tradableStocks.map((s) => (
                  <option key={s.contractAddress} value={s.contractAddress}>
                    {s.symbol} — {s.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Amount Input */}
            <div>
              <div className="flex justify-between items-center text-xs mb-1">
                <span className="font-semibold text-slate-400 uppercase tracking-wider">
                  {tradeType === 'BUY' ? 'You Pay (USDC)' : `You Sell (${selectedStock?.symbol || 'B20'})`}
                </span>
                <span className="text-slate-500 font-mono">
                  {tradeType === 'BUY' ? '6 decimals' : '8 decimals'}
                </span>
              </div>
              <div className="relative">
                <input
                  type="number"
                  min="1"
                  step="any"
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 text-ink text-base font-mono rounded-lg px-3 py-2 pr-16 focus:ring-1 focus:ring-cyan-500 outline-none"
                />
                <span className="absolute right-3 top-2.5 text-xs font-bold text-slate-400">
                  {tradeType === 'BUY' ? 'USDC' : selectedStock?.symbol || 'TOKENS'}
                </span>
              </div>

              {/* Quick Presets */}
              <div className="flex gap-2 mt-2">
                {(tradeType === 'BUY' ? ['100', '500', '1000', '5000'] : ['1', '5', '10', '25']).map((p) => (
                  <button
                    key={p}
                    onClick={() => setAmountInput(p)}
                    className="flex-1 bg-slate-800/80 hover:bg-slate-700 border border-slate-700/60 rounded py-1 text-[11px] font-mono text-slate-300 transition-colors"
                  >
                    {tradeType === 'BUY' ? `$${p}` : `${p} sh`}
                  </button>
                ))}
              </div>
            </div>

            {/* Slippage Selector */}
            <div>
              <div className="flex justify-between items-center text-xs mb-1">
                <span className="font-semibold text-slate-400 uppercase tracking-wider">Slippage Tolerance</span>
                <span className="font-mono text-cyan-400">{slippage}%</span>
              </div>
              <div className="flex gap-2">
                {[0.1, 0.5, 1.0, 2.0].map((s) => (
                  <button
                    key={s}
                    onClick={() => setSlippage(s)}
                    className={`flex-1 py-1 rounded text-xs font-mono border transition-all ${
                      slippage === s
                        ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                        : 'bg-slate-800/40 border-slate-700 text-slate-400 hover:text-white'
                    }`}
                  >
                    {s}%
                  </button>
                ))}
              </div>
            </div>

            {/* Quote Refresh & Timer */}
            <div className="pt-2 border-t border-slate-800 flex justify-between items-center text-xs text-slate-400">
              <span className="flex items-center gap-1.5 font-mono">
                <Clock className="h-3.5 w-3.5 text-cyan-400" />
                Quote TTL: <strong className="text-slate-200">{timeRemaining}s</strong>
              </span>
              <button
                onClick={() => void loadQuotes()}
                disabled={isLoadingQuote}
                className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1 text-xs"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${isLoadingQuote ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>
          </div>

          {/* Asset & Multiplier Verification Card */}
          {selectedStock && (
            <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-semibold uppercase">Token Identity</span>
                <a
                  href={`${BASESCAN_BASE_URL}/token/${selectedStock.contractAddress}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-400 hover:underline flex items-center gap-1 font-mono text-[11px]"
                >
                  {selectedStock.contractAddress.slice(0, 6)}...{selectedStock.contractAddress.slice(-4)}
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
              <div className="grid grid-cols-2 gap-2 font-mono text-[11px] pt-1 border-t border-slate-800/80">
                <div>
                  <span className="text-slate-500 block">B20 Multiplier</span>
                  <span className="text-slate-200 font-bold">{selectedStock.multiplier}x (1:1 Initial)</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Circulating Supply</span>
                  <span className="text-slate-200 font-bold">{selectedStock.totalSupply?.toLocaleString() || 'Active'}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Multi-Provider Quotes & Transaction Simulation */}
        <div className="lg:col-span-7 space-y-4">
          {/* Comparison Banner */}
          {comparisonResult && (
            <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 text-xs">
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Compass className="h-4 w-4 text-cyan-400" />
                  Route Comparison
                </span>
                <Badge tone="cyan" className="text-[10px]">Base Mainnet 8453</Badge>
              </div>
              <p className="text-slate-400 font-mono leading-relaxed">
                {comparisonResult.comparisonSummary}
              </p>
            </div>
          )}

          {/* Provider Quotes Cards */}
          <div className="space-y-3">
            {comparisonResult?.quotes.map((quote) => {
              const isBest = quote.providerId === comparisonResult.bestQuote?.providerId
              const isSelected = selectedQuote?.providerId === quote.providerId
              const isValid = quote.status === 'QUOTE_VALID'

              return (
                <div
                  key={quote.providerId}
                  onClick={() => isValid && setSelectedQuote(quote)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900 border-cyan-400 shadow-lg shadow-cyan-950/40'
                      : 'bg-slate-900/40 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-ink">{quote.providerName}</span>
                        {isBest && isValid && (
                          <Badge tone="cyan" className="text-[10px]">Best Rate</Badge>
                        )}
                        <span className="text-[11px] text-slate-500">via {quote.venue}</span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        Execution Price: <strong className="text-slate-200 font-mono">${quote.executionPrice.toFixed(2)}</strong> per share
                      </div>
                    </div>

                    <div className="text-right">
                      {isValid ? (
                        <div>
                          <span className="text-base font-bold font-mono text-emerald-400">
                            {quote.estimatedOutputFormatted} {quote.outputToken.symbol}
                          </span>
                          <div className="text-[10px] text-slate-500">
                            Min: {quote.minimumOutputFormatted} {quote.outputToken.symbol}
                          </div>
                        </div>
                      ) : (
                        <Badge tone="amber" className="text-[10px]">{quote.status}</Badge>
                      )}
                    </div>
                  </div>

                  {!isValid && (
                    <div className="p-2 bg-amber-500/10 border border-amber-500/20 rounded text-[11px] text-amber-300 mt-2 flex items-center gap-1.5">
                      <AlertTriangle className="h-3.5 w-3.5 flex-shrink-0" />
                      <span>{quote.statusReason}</span>
                    </div>
                  )}

                  {isValid && (
                    <div className="grid grid-cols-3 gap-2 text-[10px] font-mono text-slate-400 pt-2 border-t border-slate-800/60 mt-2">
                      <div>
                        <span className="text-slate-500 block">Price Impact</span>
                        <span className={quote.priceImpactPercent && quote.priceImpactPercent > 1 ? 'text-amber-400' : 'text-emerald-400'}>
                          {quote.priceImpactPercent?.toFixed(2) || '0.00'}%
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Spender Target</span>
                        <span className="text-slate-300">
                          {quote.spenderAddress.slice(0, 6)}...{quote.spenderAddress.slice(-4)}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Slippage Limit</span>
                        <span className="text-slate-300">{quote.slippageTolerancePercent}%</span>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {/* Transaction Simulation Preview Panel */}
          {selectedQuote && selectedQuote.status === 'QUOTE_VALID' && (
            <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-ink flex items-center gap-2">
                  <Zap className="h-4 w-4 text-cyan-400" />
                  Read-Only Simulation Preview
                </h4>
                {isSimulating ? (
                  <Badge tone="cyan" className="text-[10px]">
                    <RefreshCw className="h-3 w-3 mr-1 animate-spin text-cyan-400" />
                    Simulating eth_call...
                  </Badge>
                ) : simulationResult?.isSuccess ? (
                  <Badge tone="cyan" className="text-[10px]">
                    <CheckCircle2 className="h-3 w-3 mr-1 text-emerald-400" />
                    Simulation Verified
                  </Badge>
                ) : (
                  <Badge tone="amber" className="text-[10px]">Simulation Reverted</Badge>
                )}
              </div>

              <div className="p-3 bg-slate-950/60 rounded-lg border border-slate-800 text-xs font-mono space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Operation</span>
                  <span className="font-bold text-slate-200">
                    {selectedQuote.tradeType === 'BUY' ? 'BUY B20 Equity Token' : 'SELL B20 Equity Token'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Input Amount</span>
                  <span className="text-slate-200">
                    {selectedQuote.inputAmountFormatted} {selectedQuote.inputToken.symbol}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Simulated Output</span>
                  <span className="text-emerald-400 font-bold">
                    {selectedQuote.estimatedOutputFormatted} {selectedQuote.outputToken.symbol}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Minimum Guaranteed</span>
                  <span className="text-slate-300">
                    {selectedQuote.minimumOutputFormatted} {selectedQuote.outputToken.symbol}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Estimated Gas Units</span>
                  <span className="text-slate-300">
                    {simulationResult?.gasEstimate ? `${simulationResult.gasEstimate.toString()} gas` : '~165,000 gas'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Verified Spender Contract</span>
                  <span className="text-cyan-300">
                    {selectedQuote.spenderAddress}
                  </span>
                </div>
              </div>

              {/* Action Button: Strictly Disabled Preview */}
              <div className="space-y-2">
                <Button
                  variant="secondary"
                  size="md"
                  disabled
                  className="w-full opacity-60 cursor-not-allowed justify-center"
                >
                  Execute Swap (Disabled in Phase 8.3.1)
                </Button>
                <p className="text-[11px] text-slate-500 text-center italic">
                  Non-custodial execution engine is in research & simulation mode. Transaction submission requires Phase 8.3.2 activation.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
