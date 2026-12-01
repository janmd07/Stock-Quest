/**
 * Execution Center — Non-Custodial User-Authorized Trading Interface
 * Phase 8.3.2: User-Authorized Non-Custodial Execution Engine
 * 
 * Strict specifications:
 * - Wallet connection & dual-chain awareness (Base Mainnet 8453 / Base Sepolia 84532).
 * - Real-time pre-flight eligibility engine & checklist.
 * - Exact-amount approval review (No unlimited approvals).
 * - Aerodrome Finance swap review with minimum output protection.
 * - Non-custodial signing: Wallet itself signs; StockQuest never handles private keys.
 * - Testnet execution guard: Base Mainnet write operations strictly disabled in this phase.
 */

import { useState, useEffect, useMemo, useCallback } from 'react'
import { useAccount, useSendTransaction, useSwitchChain } from 'wagmi'
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Info,
  Lock,
  RefreshCw,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Wallet,
  XCircle,
  Zap,
} from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { useBaseStockEngine } from '@/lib/baseStocks/useBaseStockEngine'
import {
  BASE_MAINNET_CHAIN_ID,
  BASE_SEPOLIA_CHAIN_ID,
  type ConstructedTransaction,
  type EligibilityAssessment,
  type ExecutionHistoryRecord,
  type ProviderQuote,
  type QuoteRequest,
  type TradeType,
  type TransactionLifecycleState,
} from '@/lib/execution/types'
import { getAerodromeQuote } from '@/lib/execution/aerodromeProvider'
import {
  buildExactApprovalTx,
  buildAerodromeBuyTx,
  buildAerodromeSellTx,
  MainnetWriteForbiddenError,
} from '@/lib/execution/transactionBuilder'
import { evaluateExecutionEligibility } from '@/lib/execution/eligibilityEngine'
import {
  getChainName,
} from '@/lib/execution/walletChainManager'
import {
  loadExecutionHistory,
} from '@/lib/execution/transactionLifecycle'
import {
  verifyBaseSepoliaInfrastructure,
  type TestnetInfrastructureReport,
} from '@/lib/execution/testnetInfrastructure'
import { toAttributedSendTransactionParams } from '@/lib/web3/attribution'

interface ExecutionCenterProps {
  onReturnToDashboard?: () => void
}

export function ExecutionCenter({ onReturnToDashboard }: ExecutionCenterProps) {
  const { address: wagmiAddress, isConnected, chain } = useAccount()
  const { switchChain } = useSwitchChain()
  const { sendTransactionAsync } = useSendTransaction()

  const { stocks } = useBaseStockEngine()

  // Trade selection state
  const [selectedStockAddress, setSelectedStockAddress] = useState<`0x${string}`>(() => {
    return '0xb20000000000000000000078ee7ce2fe4908108c' // NVDAc canonical
  })
  const [tradeType, setTradeType] = useState<TradeType>('BUY')
  const [amountInput, setAmountInput] = useState<string>('100')
  const [slippage, setSlippage] = useState<number>(0.5)

  // Live Quote & Assessment state
  const [quote, setQuote] = useState<ProviderQuote | null>(null)
  const [isLoadingQuote, setIsLoadingQuote] = useState<boolean>(false)
  const [timeRemaining, setTimeRemaining] = useState<number>(30)
  const [eligibility, setEligibility] = useState<EligibilityAssessment | null>(null)

  // Testnet Infrastructure Report
  const [testnetReport, setTestnetReport] = useState<TestnetInfrastructureReport | null>(null)

  // Transaction Lifecycle state
  const [lifecycleState, setLifecycleState] = useState<TransactionLifecycleState>('IDLE')
  const [activeApprovalTx, setActiveApprovalTx] = useState<ConstructedTransaction | null>(null)
  const [activeSwapTx, setActiveSwapTx] = useState<ConstructedTransaction | null>(null)
  const [lifecycleError, setLifecycleError] = useState<string | null>(null)
  const [history] = useState<ExecutionHistoryRecord[]>(() => loadExecutionHistory())

  // Search in asset dropdown
  const [searchQuery, setSearchQuery] = useState('')

  const activeChainId = chain?.id ?? BASE_MAINNET_CHAIN_ID
  const isMainnet = activeChainId === BASE_MAINNET_CHAIN_ID
  const isSepolia = activeChainId === BASE_SEPOLIA_CHAIN_ID

  const selectedStock = useMemo(() => {
    return stocks.find((s) => s.contractAddress.toLowerCase() === selectedStockAddress.toLowerCase())
  }, [stocks, selectedStockAddress])

  // Filter circulating stocks for selector
  const availableStocks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return stocks.filter((s) => {
      const matchesSearch =
        !q ||
        s.symbol.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.underlyingTicker.toLowerCase().includes(q)
      return matchesSearch && s.supplyStatus === 'circulating'
    })
  }, [stocks, searchQuery])

  // Fetch Testnet Infrastructure Report on mount
  useEffect(() => {
    void verifyBaseSepoliaInfrastructure().then(setTestnetReport)
  }, [])

  // Load live quote
  const loadQuote = useCallback(async () => {
    if (!selectedStockAddress || !amountInput || parseFloat(amountInput) <= 0) return
    setIsLoadingQuote(true)
    try {
      const req: QuoteRequest = {
        stockAddress: selectedStockAddress,
        tradeType,
        amountFormatted: amountInput,
        slippageTolerancePercent: slippage,
        userAddress: wagmiAddress,
      }
      const q = await getAerodromeQuote(req)
      setQuote(q)
      setTimeRemaining(30)
    } catch {
      setQuote(null)
    } finally {
      setIsLoadingQuote(false)
    }
  }, [selectedStockAddress, tradeType, amountInput, slippage, wagmiAddress])

  // Trigger quote load on parameter changes
  useEffect(() => {
    const timer = setTimeout(() => {
      void loadQuote()
    }, 0)
    return () => clearTimeout(timer)
  }, [loadQuote])

  // 30s TTL timer
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          void loadQuote()
          return 30
        }
        return prev - 1
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [loadQuote])

  // Evaluate execution eligibility
  useEffect(() => {
    let isCancelled = false
    const run = async () => {
      if (!quote) {
        setEligibility(null)
        return
      }
      try {
        const assessment = await evaluateExecutionEligibility(
          quote,
          wagmiAddress,
          activeChainId,
          true
        )
        if (!isCancelled) {
          setEligibility(assessment)

          // If eligible, construct transactions in memory
          if (assessment.isEligible && selectedStock) {
            try {
              if (assessment.needsApproval) {
                const approvalTx = buildExactApprovalTx({
                  tokenAddress: quote.inputToken.address,
                  spenderAddress: quote.spenderAddress,
                  exactAmountRaw: quote.inputAmountRaw,
                  chainId: activeChainId,
                  tokenSymbol: quote.inputToken.symbol,
                })
                setActiveApprovalTx(approvalTx)
              } else {
                setActiveApprovalTx(null)
              }

              if (tradeType === 'BUY') {
                const swapTx = buildAerodromeBuyTx({
                  stockAddress: selectedStock.contractAddress,
                  usdcAmountInRaw: quote.inputAmountRaw,
                  minStockOutRaw: quote.minimumOutputAmountRaw,
                  recipient: wagmiAddress!,
                  chainId: activeChainId,
                  stockSymbol: selectedStock.symbol,
                })
                setActiveSwapTx(swapTx)
              } else {
                const swapTx = buildAerodromeSellTx({
                  stockAddress: selectedStock.contractAddress,
                  stockAmountInRaw: quote.inputAmountRaw,
                  minUsdcOutRaw: quote.minimumOutputAmountRaw,
                  recipient: wagmiAddress!,
                  chainId: activeChainId,
                  stockSymbol: selectedStock.symbol,
                })
                setActiveSwapTx(swapTx)
              }
            } catch (txErr: unknown) {
              // Mainnet write guard caught cleanly
              if (txErr instanceof MainnetWriteForbiddenError) {
                // Mainnet write prohibited: leave tx null and note guard in UI
                setActiveApprovalTx(null)
                setActiveSwapTx(null)
              }
            }
          }
        }
      } catch {
        // Fallback
      }
    }
    void run()
    return () => {
      isCancelled = true
    }
  }, [quote, wagmiAddress, activeChainId, selectedStock, tradeType])

  // Handle explicit user action for exact approval
  const handleAuthorizeApproval = async () => {
    if (!activeApprovalTx || !wagmiAddress) return
    setLifecycleState('AWAITING_APPROVAL')
    setLifecycleError(null)

    try {
      // In Phase 8.3.2: Base Mainnet writes are blocked; Base Sepolia requires compatible test assets
      if (isMainnet) {
        throw new Error('Base Mainnet write operations are strictly disabled in Phase 8.3.2.')
      }
      if (isSepolia && (!testnetReport?.hasActiveTestLiquidityPools)) {
        throw new Error(testnetReport?.executionBlockerReason || 'Compatible testnet assets are not available on Base Sepolia.')
      }

      // If testnet condition is satisfied, user wallet performs signing with ERC-8021 Base Builder attribution
      setLifecycleState('PENDING_APPROVAL')
      await sendTransactionAsync(toAttributedSendTransactionParams(activeApprovalTx, activeChainId))
      setLifecycleState('APPROVAL_CONFIRMED')
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err)
      setLifecycleError(msg)
      setLifecycleState('IDLE')
    }
  }

  // Handle explicit user action for swap execution
  const handleAuthorizeSwap = async () => {
    if (!activeSwapTx || !wagmiAddress || !quote) return
    setLifecycleState('AWAITING_SWAP')
    setLifecycleError(null)

    try {
      if (isMainnet) {
        throw new Error('Base Mainnet write operations are strictly prohibited during Phase 8.3.2 development.')
      }
      if (isSepolia && (!testnetReport?.hasActiveTestLiquidityPools)) {
        throw new Error(testnetReport?.executionBlockerReason || 'Compatible testnet assets are not available on Base Sepolia.')
      }

      setLifecycleState('PENDING_SWAP')
      await sendTransactionAsync(toAttributedSendTransactionParams(activeSwapTx, activeChainId))
      setLifecycleState('SUCCESS')
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err)
      setLifecycleError(msg)
      setLifecycleState('IDLE')
    }
  }

  return (
    <div className="space-y-6 pb-16">
      {/* Top Banner / Chain & Security Header */}
      <div className="relative overflow-hidden rounded-2xl border border-cyan-500/30 bg-gradient-to-r from-void via-cyan-950/20 to-void p-6 shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge tone={isMainnet ? 'cyan' : isSepolia ? 'amber' : 'neutral'} className="font-mono text-xs uppercase tracking-wider">
                {getChainName(activeChainId)} ({activeChainId})
              </Badge>
              <Badge tone="blue" className="font-mono text-xs uppercase tracking-wider">
                Phase 8.3.2 Engine
              </Badge>
              <span className="flex items-center gap-1 text-xs text-amber-400 font-medium bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                <ShieldCheck className="h-3.5 w-3.5" />
                User-Authorized Non-Custodial
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-ink flex items-center gap-3">
              <Zap className="h-7 w-7 text-cyan-400" />
              Non-Custodial Execution Center
            </h1>
            <p className="text-sm text-slate-400 max-w-2xl">
              Construct, inspect, and authorize non-custodial swaps for verified Base tokenized stocks. 
              Enforces exact-amount approvals, minimum output protection, and strict testnet isolation.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="md"
              onClick={() => void loadQuote()}
              disabled={isLoadingQuote}
              className="border-slate-700 bg-slate-900/60 text-slate-300 hover:text-white"
            >
              <RefreshCw className={`h-4 w-4 mr-1.5 ${isLoadingQuote ? 'animate-spin' : ''}`} />
              Refresh Quote
            </Button>
            {onReturnToDashboard && (
              <Button
                variant="secondary"
                size="md"
                onClick={onReturnToDashboard}
                className="border-slate-800 text-slate-400 hover:text-white"
              >
                Dashboard
              </Button>
            )}
          </div>
        </div>

        {/* Security Notice Strip */}
        <div className="mt-4 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-cyan-400" />
              Private Keys Never Handled
            </span>
            <span className="flex items-center gap-1.5">
              <Shield className="h-3.5 w-3.5 text-emerald-400" />
              Exact-Amount Approvals Only
            </span>
            <span className="flex items-center gap-1.5 text-amber-400">
              <AlertTriangle className="h-3.5 w-3.5" />
              Mainnet Write Operations Blocked in Phase 8.3.2
            </span>
          </div>
          <span className="text-slate-500 italic">
            Primary AMM Venue: Aerodrome Router V2 (0xcF77...4E43)
          </span>
        </div>
      </div>

      {/* Grid: Left Column (Trade Inputs) & Right Column (Eligibility & Review) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Asset Selection, Trade Setup, Quote Preview */}
        <div className="lg:col-span-5 space-y-6">
          {/* Card 1: Wallet & Network Status */}
          <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <Wallet className="h-3.5 w-3.5 text-cyan-400" />
                Wallet & Network
              </span>
              {isConnected ? (
                <Badge tone="cyan" className="text-[10px]">Connected</Badge>
              ) : (
                <Badge tone="amber" className="text-[10px]">Disconnected</Badge>
              )}
            </div>

            <div className="p-3 bg-slate-950/60 rounded-lg border border-slate-800 text-xs font-mono space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Account:</span>
                <span className="text-slate-200">
                  {wagmiAddress ? `${wagmiAddress.slice(0, 8)}...${wagmiAddress.slice(-6)}` : 'No wallet connected'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Network:</span>
                <span className="text-cyan-300 font-bold">{getChainName(activeChainId)} ({activeChainId})</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Native Gas (ETH):</span>
                <span className="text-slate-200 font-bold">{eligibility?.userNativeGasFormatted ?? '0.00000'} ETH</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">USDC Balance:</span>
                <span className="text-emerald-400 font-bold">
                  ${eligibility?.userBalanceFormatted ?? '0.00'}
                </span>
              </div>
            </div>

            {/* Network Switching Controls */}
            <div className="flex items-center gap-2 pt-1">
              {isMainnet ? (
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => switchChain?.({ chainId: BASE_SEPOLIA_CHAIN_ID })}
                  className="w-full text-xs border-amber-500/30 text-amber-300 hover:bg-amber-500/10"
                >
                  Switch to Base Sepolia Testnet
                </Button>
              ) : (
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => switchChain?.({ chainId: BASE_MAINNET_CHAIN_ID })}
                  className="w-full text-xs border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/10"
                >
                  Switch to Base Mainnet (Read-Only)
                </Button>
              )}
            </div>
          </div>

          {/* Card 2: Trade Parameters */}
          <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-ink flex items-center justify-between">
              <span>Trade Configuration</span>
              <span className="text-xs text-slate-400 font-normal">Aerodrome Router V2</span>
            </h3>

            {/* BUY / SELL Switcher */}
            <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1 rounded-lg border border-slate-800">
              <button
                onClick={() => setTradeType('BUY')}
                className={`py-2 text-xs font-bold rounded-md transition-all ${
                  tradeType === 'BUY'
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                BUY (USDC → Stock)
              </button>
              <button
                onClick={() => setTradeType('SELL')}
                className={`py-2 text-xs font-bold rounded-md transition-all ${
                  tradeType === 'SELL'
                    ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                SELL (Stock → USDC)
              </button>
            </div>

            {/* Asset Selector */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">
                  Select Tokenized Stock:
                </label>
                <span className="text-[11px] text-slate-500 font-mono">{availableStocks.length} available</span>
              </div>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Filter by ticker or name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-ink outline-none focus:border-cyan-500"
                />
              </div>
              <select
                value={selectedStockAddress}
                onChange={(e) => setSelectedStockAddress(e.target.value as `0x${string}`)}
                className="w-full bg-slate-800 border border-slate-700 text-ink text-sm rounded-lg p-2.5 outline-none focus:ring-1 focus:ring-cyan-500 cursor-pointer"
              >
                {availableStocks.map((stock) => (
                  <option key={stock.contractAddress} value={stock.contractAddress}>
                    {stock.symbol} — {stock.name} ({stock.underlyingTicker})
                  </option>
                ))}
              </select>
            </div>

            {/* Amount Input & Preset Chips */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs text-slate-400">
                <span className="font-semibold uppercase tracking-wider">
                  {tradeType === 'BUY' ? 'Input Amount (USDC):' : `Input Amount (${selectedStock?.symbol ?? 'Shares'}):`}
                </span>
                <span>
                  Balance: {eligibility?.userBalanceFormatted ?? '0.00'}
                </span>
              </div>

              <div className="relative">
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-lg font-mono text-ink outline-none focus:border-cyan-500"
                  placeholder="0.00"
                />
                <span className="absolute right-3 top-3.5 text-xs font-bold text-slate-400 font-mono">
                  {tradeType === 'BUY' ? 'USDC' : selectedStock?.symbol}
                </span>
              </div>

              {/* Preset Chips */}
              <div className="flex gap-2 pt-1">
                {(tradeType === 'BUY' ? ['50', '100', '250', '500', '1000'] : ['0.5', '1.0', '2.5', '5.0', '10.0']).map((chip) => (
                  <button
                    key={chip}
                    onClick={() => setAmountInput(chip)}
                    className="flex-1 py-1 text-[11px] font-mono bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700"
                  >
                    {tradeType === 'BUY' ? `$${chip}` : `${chip} sh`}
                  </button>
                ))}
              </div>
            </div>

            {/* Slippage Selector */}
            <div className="space-y-1.5 pt-2 border-t border-slate-800">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 uppercase font-semibold">Max Slippage Tolerance:</span>
                <span className="text-cyan-400 font-mono font-bold">{slippage}%</span>
              </div>
              <div className="flex gap-2">
                {[0.1, 0.5, 1.0, 2.0].map((val) => (
                  <button
                    key={val}
                    onClick={() => setSlippage(val)}
                    className={`flex-1 py-1 text-xs rounded border transition-colors ${
                      slippage === val
                        ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50 font-bold'
                        : 'bg-slate-800/60 text-slate-400 border-slate-700 hover:text-white'
                    }`}
                  >
                    {val}%
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Card 3: Live Quote Output & Expiry */}
          {quote && (
            <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400 uppercase font-semibold flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-cyan-400" />
                  Live Quote Guarantee
                </span>
                <span className="text-cyan-400 font-mono font-bold">
                  Auto-refresh in {timeRemaining}s
                </span>
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-cyan-400 h-full transition-all duration-1000"
                  style={{ width: `${(timeRemaining / 30) * 100}%` }}
                />
              </div>

              <div className="p-3 bg-slate-950/60 rounded-lg border border-slate-800 text-xs font-mono space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Expected Output:</span>
                  <span className="text-emerald-400 font-bold text-sm">
                    {quote.estimatedOutputFormatted} {quote.outputToken.symbol}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Min Guaranteed (0.5% slip):</span>
                  <span className="text-slate-200 font-bold">
                    {quote.minimumOutputFormatted} {quote.outputToken.symbol}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Execution Reference Price:</span>
                  <span className="text-slate-300">${quote.executionPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Estimated Price Impact:</span>
                  <span className={quote.priceImpactPercent && quote.priceImpactPercent > 1 ? 'text-amber-400' : 'text-emerald-400'}>
                    {quote.priceImpactPercent?.toFixed(2) || '0.00'}%
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Verified Spender:</span>
                  <span className="text-slate-300 font-mono">
                    {quote.spenderAddress.slice(0, 8)}...{quote.spenderAddress.slice(-6)}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Pre-flight Eligibility, Authorization Steps & History */}
        <div className="lg:col-span-7 space-y-6">
          {/* Card 4: Pre-Flight Execution Eligibility Engine */}
          <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-ink flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-cyan-400" />
                Pre-Flight Eligibility Engine
              </h3>
              {eligibility && (
                <Badge
                  tone={
                    eligibility.status === 'READY_FOR_USER_REVIEW'
                      ? 'cyan'
                      : eligibility.status === 'INSUFFICIENT_BALANCE' || eligibility.status === 'INSUFFICIENT_GAS'
                      ? 'amber'
                      : 'neutral'
                  }
                  className="text-[10px] font-mono uppercase"
                >
                  {eligibility.status}
                </Badge>
              )}
            </div>

            {/* Checklist */}
            <div className="space-y-2">
              {eligibility?.checks.map((check) => (
                <div
                  key={check.id}
                  className={`p-2.5 rounded-lg border text-xs flex items-center justify-between transition-colors ${
                    check.passed
                      ? 'bg-emerald-950/20 border-emerald-500/20 text-slate-300'
                      : 'bg-rose-950/20 border-rose-500/30 text-rose-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {check.passed ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 flex-shrink-0" />
                    ) : (
                      <XCircle className="h-4 w-4 text-rose-400 flex-shrink-0" />
                    )}
                    <span className="font-semibold">{check.label}</span>
                  </div>
                  <span className="text-[11px] font-mono text-slate-400">{check.message}</span>
                </div>
              ))}
            </div>

            {/* Status summary banner */}
            <div
              className={`p-3 rounded-lg text-xs font-medium border ${
                eligibility?.isEligible
                  ? 'bg-cyan-950/30 border-cyan-500/40 text-cyan-300'
                  : 'bg-amber-950/30 border-amber-500/40 text-amber-300'
              }`}
            >
              <div className="flex items-start gap-2">
                <Info className="h-4 w-4 flex-shrink-0 mt-0.5" />
                <span>{eligibility?.reason}</span>
              </div>
            </div>
          </div>

          {/* Card 5: Explicit Authorization Steps */}
          <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-ink flex items-center gap-2">
              <Zap className="h-4 w-4 text-cyan-400" />
              Two-Step Explicit User Authorization
            </h3>

            {/* STEP A: Exact-Amount ERC-20 Approval */}
            <div className={`p-4 rounded-xl border transition-all ${
              eligibility?.needsApproval
                ? 'bg-amber-950/20 border-amber-500/40'
                : 'bg-slate-950/40 border-slate-800 opacity-80'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="h-6 w-6 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center text-xs font-bold font-mono">
                    1
                  </span>
                  <span className="text-sm font-bold text-slate-200">
                    Step A: Exact-Amount ERC-20 Approval
                  </span>
                </div>
                {!eligibility?.needsApproval ? (
                  <Badge tone="cyan" className="text-[10px]">
                    <CheckCircle2 className="h-3 w-3 mr-1 text-emerald-400" />
                    Allowance Verified
                  </Badge>
                ) : (
                  <Badge tone="amber" className="text-[10px]">Approval Required</Badge>
                )}
              </div>

              <p className="text-xs text-slate-400 mb-3">
                Grants Aerodrome Router permission to transfer exactly{' '}
                <strong className="text-slate-200 font-mono">{quote?.inputAmountFormatted} {quote?.inputToken.symbol}</strong>.
                Unlimited approvals are strictly blocked to protect user capital.
              </p>

              <div className="flex items-center justify-between text-xs font-mono text-slate-500 mb-3">
                <span>Current Onchain Allowance:</span>
                <span className="text-slate-300">{eligibility?.currentAllowanceFormatted ?? '0'} {quote?.inputToken.symbol}</span>
              </div>

              <Button
                variant="secondary"
                size="md"
                onClick={handleAuthorizeApproval}
                disabled={!eligibility?.needsApproval || lifecycleState !== 'IDLE'}
                className="w-full border-amber-500/40 text-amber-300 hover:bg-amber-500/10 text-xs font-bold"
              >
                {lifecycleState === 'AWAITING_APPROVAL' ? (
                  <>
                    <RefreshCw className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                    Waiting for Wallet Signature...
                  </>
                ) : lifecycleState === 'PENDING_APPROVAL' ? (
                  <>
                    <RefreshCw className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                    Confirming Onchain...
                  </>
                ) : (
                  `Approve Exact ${quote?.inputAmountFormatted ?? '0'} ${quote?.inputToken.symbol ?? ''}`
                )}
              </Button>
            </div>

            {/* STEP B: Swap Authorization */}
            <div className={`p-4 rounded-xl border transition-all ${
              !eligibility?.needsApproval && eligibility?.isEligible
                ? 'bg-cyan-950/20 border-cyan-500/40'
                : 'bg-slate-950/40 border-slate-800 opacity-60'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="h-6 w-6 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center text-xs font-bold font-mono">
                    2
                  </span>
                  <span className="text-sm font-bold text-slate-200">
                    Step B: Authorize Non-Custodial Swap
                  </span>
                </div>
                <Badge tone="cyan" className="text-[10px]">Aerodrome AMM</Badge>
              </div>

              <p className="text-xs text-slate-400 mb-3">
                Execute trade for {quote?.estimatedOutputFormatted} {quote?.outputToken.symbol} via Aerodrome Router with {slippage}% slippage limit.
              </p>

              {/* Mainnet Blocker Notice */}
              {isMainnet && (
                <div className="p-3 mb-3 bg-amber-500/10 border border-amber-500/30 rounded-lg text-xs text-amber-300 flex items-start gap-2">
                  <ShieldAlert className="h-4 w-4 text-amber-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <strong>Base Mainnet Safety Lock:</strong> Live write operations are strictly disabled during this phase. 
                    Switch to Base Sepolia testnet to review authorized execution workflows.
                  </div>
                </div>
              )}

              {/* Sepolia Testnet Infrastructure Notice */}
              {isSepolia && testnetReport && !testnetReport.hasActiveTestLiquidityPools && (
                <div className="p-3 mb-3 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-300 space-y-1">
                  <div className="flex items-center gap-1.5 text-amber-400 font-bold">
                    <Info className="h-4 w-4" />
                    Base Sepolia Testnet Infrastructure Status
                  </div>
                  <p className="text-slate-400 leading-relaxed text-[11px]">
                    {testnetReport.executionBlockerReason}
                  </p>
                </div>
              )}

              {lifecycleError && (
                <div className="p-2.5 mb-3 bg-rose-950/30 border border-rose-500/40 rounded-lg text-xs text-rose-300 flex items-center gap-2">
                  <XCircle className="h-4 w-4 flex-shrink-0" />
                  <span>{lifecycleError}</span>
                </div>
              )}

              <Button
                variant="primary"
                size="md"
                onClick={handleAuthorizeSwap}
                disabled={
                  eligibility?.needsApproval ||
                  !eligibility?.isEligible ||
                  lifecycleState !== 'IDLE' ||
                  isMainnet
                }
                className="w-full text-xs font-bold"
              >
                {lifecycleState === 'AWAITING_SWAP' ? (
                  <>
                    <RefreshCw className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                    Waiting for Wallet Signature...
                  </>
                ) : lifecycleState === 'PENDING_SWAP' ? (
                  <>
                    <RefreshCw className="h-3.5 w-3.5 mr-1.5 animate-spin" />
                    Confirming Swap Onchain...
                  </>
                ) : isMainnet ? (
                  'Mainnet Writes Disabled (Safety Policy)'
                ) : (
                  `Authorize ${tradeType} Swap`
                )}
              </Button>
            </div>
          </div>

          {/* Card 6: Recent Execution History */}
          <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800 space-y-3">
            <h3 className="text-sm font-bold text-ink flex items-center justify-between">
              <span>Execution Activity & History</span>
              <span className="text-xs text-slate-500 font-mono">{history.length} records</span>
            </h3>

            {history.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-xs">
                No transactions submitted yet. All operations require explicit user authorization.
              </div>
            ) : (
              <div className="space-y-2">
                {history.slice(0, 5).map((rec) => (
                  <div
                    key={rec.id}
                    className="p-3 bg-slate-950/60 rounded-lg border border-slate-800 text-xs flex items-center justify-between"
                  >
                    <div>
                      <div className="font-bold text-slate-200">
                        {rec.side} {rec.stockSymbol}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {rec.inputFormatted} → {rec.outputFormatted}
                      </div>
                    </div>
                    <div className="text-right">
                      <Badge tone={rec.status === 'SUCCESS' ? 'cyan' : 'neutral'} className="text-[10px]">
                        {rec.status}
                      </Badge>
                      <div className="text-[10px] text-slate-500 mt-1">
                        {new Date(rec.timestamp).toLocaleTimeString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
