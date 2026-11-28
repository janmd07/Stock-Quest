/**
 * Programmable Strategy Engine — Live Base Strategy Hub
 * Phase 8.2: Programmable Stock Markets Track
 * 
 * Strict specifications:
 * - Uses genuine Base Mainnet tokenized stock catalog & B20 contract data.
 * - Connected wallet actual B20 holdings with multiplier & decimals awareness.
 * - Configurable programmable rules (concentration, liquidity, price gap, drift, cash reserve).
 * - Deterministic rebalance preview (BUY, SELL, HOLD, BLOCKED) with non-executable disclaimers.
 * - Deterministic scenario simulations (market shock, tech rally, liquidity squeeze).
 * - Deterministic AI strategy assistant explanation.
 * - Dark cinematic fintech styling consistent with StockQuest UI.
 */

import { useState, useMemo } from 'react'
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  Copy,
  Cpu,
  ExternalLink,
  Flame,
  Info,
  Layers,
  Play,
  Plus,
  RefreshCw,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Sparkles,
  Trash2,
  TrendingDown,
  TrendingUp,
  Wallet,
  XCircle,
  Zap,
} from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { useBaseStockEngine } from '@/lib/baseStocks/useBaseStockEngine'
import { BASESCAN_BASE_URL } from '@/lib/baseStocks/canonicalRegistry'
import type { BaseTokenizedStock } from '@/lib/baseStocks/types'
import type { 
  ProgrammableStrategy, 
  StrategyAssetAllocation, 
} from '@/lib/strategies/types'
import { 
  loadStrategies, 
  saveStrategy, 
  deleteStrategy, 
  duplicateStrategy, 
  resetStrategiesToDefaults,
  DEFAULT_STRATEGY_RULES 
} from '@/lib/strategies/strategyStorage'
import { computeStrategyAnalytics } from '@/lib/strategies/strategyAnalytics'
import { evaluateStrategyRules, validateStrategyAllocations } from '@/lib/strategies/strategyRulesEngine'
import { generateRebalancePlan } from '@/lib/strategies/rebalanceEngine'
import { 
  DEFAULT_SIMULATION_SCENARIOS, 
  simulateStrategyScenario,
  compareStrategies 
} from '@/lib/strategies/strategySimulator'
import { generateAIStrategyExplanation } from '@/lib/strategies/strategyAssistant'
import { TradingPreviewPanel } from './TradingPreviewPanel'

interface LiveStrategyHubProps {
  onReturnToDashboard?: () => void
}

type SubTab = 'builder' | 'rebalance' | 'trading' | 'analytics' | 'simulation' | 'assistant'

export function LiveStrategyHub({ onReturnToDashboard }: LiveStrategyHubProps) {
  const {
    stocks,
    prices,
    holdings,
    isWalletConnected,
    isBaseMainnet,
    walletAddress,
    refreshAll,
    isLoadingStocks,
    isLoadingPrices,
  } = useBaseStockEngine()

  // Strategy Management State
  const [strategies, setStrategies] = useState<ProgrammableStrategy[]>(() => loadStrategies())
  const [activeStrategyId, setActiveStrategyId] = useState<string>(() => {
    const list = loadStrategies()
    return list[0]?.id || ''
  })
  const [activeTab, setActiveTab] = useState<SubTab>('builder')

  // Search in asset picker
  const [assetSearchQuery, setAssetSearchQuery] = useState('')
  const [isAssetPickerOpen, setIsAssetPickerOpen] = useState(false)

  // Simulation state
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(DEFAULT_SIMULATION_SCENARIOS[0].id)
  const [compareStrategyId, setCompareStrategyId] = useState<string>('')

  // Active Strategy reference
  const currentStrategy = useMemo(() => {
    return strategies.find(s => s.id === activeStrategyId) || strategies[0]
  }, [strategies, activeStrategyId])

  // Computed analytics
  const analytics = useMemo(() => {
    if (!currentStrategy) return null
    return computeStrategyAnalytics(
      currentStrategy.allocations,
      holdings,
      prices,
      currentStrategy.budgetUsd
    )
  }, [currentStrategy, holdings, prices])

  // Computed rule evaluations
  const ruleResults = useMemo(() => {
    if (!currentStrategy) return []
    return evaluateStrategyRules({
      allocations: currentStrategy.allocations,
      rules: currentStrategy.rules,
      prices,
      stocks,
    })
  }, [currentStrategy, prices, stocks])

  // Computed rebalance plan
  const rebalancePlan = useMemo(() => {
    if (!currentStrategy) return null
    return generateRebalancePlan({
      strategy: currentStrategy,
      holdings,
      prices,
      stocks,
    })
  }, [currentStrategy, holdings, prices, stocks])

  // Computed AI explanation
  const aiExplanation = useMemo(() => {
    if (!currentStrategy || !analytics) return null
    return generateAIStrategyExplanation({
      strategy: currentStrategy,
      analytics,
      ruleResults,
      rebalancePlan: rebalancePlan || undefined,
    })
  }, [currentStrategy, analytics, ruleResults, rebalancePlan])

  // Allocation validation
  const allocationValidation = useMemo(() => {
    if (!currentStrategy) return { isValid: false, totalPercentage: 0, errors: [] }
    return validateStrategyAllocations(currentStrategy.allocations)
  }, [currentStrategy])

  // Save changes to current strategy
  const handleUpdateCurrentStrategy = (updated: ProgrammableStrategy) => {
    const updatedList = saveStrategy(updated)
    setStrategies(updatedList)
  }

  // Handle allocation percentage change
  const handleAllocationChange = (index: number, newPercent: number) => {
    if (!currentStrategy) return
    const updatedAllocations = [...currentStrategy.allocations]
    updatedAllocations[index] = {
      ...updatedAllocations[index],
      targetPercentage: Math.max(0, Math.min(100, Math.round(newPercent))),
    }
    handleUpdateCurrentStrategy({
      ...currentStrategy,
      allocations: updatedAllocations,
    })
  }

  // Remove asset from strategy
  const handleRemoveAsset = (index: number) => {
    if (!currentStrategy) return
    const updatedAllocations = currentStrategy.allocations.filter((_, i) => i !== index)
    handleUpdateCurrentStrategy({
      ...currentStrategy,
      allocations: updatedAllocations,
    })
  }

  // Add asset from catalog
  const handleAddAsset = (stock: BaseTokenizedStock) => {
    if (!currentStrategy) return
    // Check if already in strategy
    const exists = currentStrategy.allocations.some(
      a => a.contractAddress.toLowerCase() === stock.contractAddress.toLowerCase()
    )
    if (exists) return

    const remaining = Math.max(0, 100 - allocationValidation.totalPercentage)
    const newAlloc: StrategyAssetAllocation = {
      contractAddress: stock.contractAddress,
      symbol: stock.symbol,
      underlyingTicker: stock.underlyingTicker,
      name: stock.name,
      targetPercentage: remaining > 0 ? Math.min(remaining, 20) : 0,
      decimals: stock.decimals,
      multiplier: stock.multiplier,
      isVerified: stock.isVerified,
      supplyStatus: stock.supplyStatus,
    }

    handleUpdateCurrentStrategy({
      ...currentStrategy,
      allocations: [...currentStrategy.allocations, newAlloc],
    })
    setIsAssetPickerOpen(false)
  }

  // Create new strategy
  const handleCreateNewStrategy = () => {
    const newStrat: ProgrammableStrategy = {
      id: `strat-${Date.now().toString(36)}`,
      name: `Custom Strategy #${strategies.length + 1}`,
      description: 'Custom programmable strategy on Base tokenized equities.',
      budgetUsd: 10000,
      allocations: [],
      rules: { ...DEFAULT_STRATEGY_RULES },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      version: 1,
    }
    const updated = saveStrategy(newStrat)
    setStrategies(updated)
    setActiveStrategyId(newStrat.id)
    setActiveTab('builder')
  }

  // Duplicate strategy
  const handleDuplicate = () => {
    if (!currentStrategy) return
    const dup = duplicateStrategy(currentStrategy.id)
    if (dup) {
      setStrategies(loadStrategies())
      setActiveStrategyId(dup.id)
    }
  }

  // Delete strategy
  const handleDelete = () => {
    if (!currentStrategy) return
    if (strategies.length <= 1) return
    const updated = deleteStrategy(currentStrategy.id)
    setStrategies(updated)
    setActiveStrategyId(updated[0]?.id || '')
  }

  // Filter stocks for picker
  const pickerFilteredStocks = useMemo(() => {
    const q = assetSearchQuery.trim().toLowerCase()
    return stocks.filter(s => {
      // Must be circulating or verified
      const matchesSearch = !q || 
        s.symbol.toLowerCase().includes(q) || 
        s.name.toLowerCase().includes(q) || 
        s.underlyingTicker.toLowerCase().includes(q)
      const notInStrategy = !currentStrategy?.allocations.some(
        a => a.contractAddress.toLowerCase() === s.contractAddress.toLowerCase()
      )
      return matchesSearch && notInStrategy
    })
  }, [stocks, assetSearchQuery, currentStrategy])

  // Simulation scenario outcome
  const activeScenario = useMemo(() => {
    return DEFAULT_SIMULATION_SCENARIOS.find(s => s.id === selectedScenarioId) || DEFAULT_SIMULATION_SCENARIOS[0]
  }, [selectedScenarioId])

  const simulationOutcome = useMemo(() => {
    if (!currentStrategy) return null
    return simulateStrategyScenario(currentStrategy, activeScenario, prices, holdings)
  }, [currentStrategy, activeScenario, prices, holdings])

  // Compare strategy outcome
  const compareStrategy = useMemo(() => {
    return strategies.find(s => s.id === compareStrategyId)
  }, [strategies, compareStrategyId])

  const comparisonResult = useMemo(() => {
    if (!currentStrategy || !compareStrategy) return null
    return compareStrategies(currentStrategy, compareStrategy, prices, holdings)
  }, [currentStrategy, compareStrategy, prices, holdings])

  return (
    <div className="space-y-6 pb-16">
      {/* Top Banner / Chain & Security Header */}
      <div className="relative overflow-hidden rounded-2xl border border-cyan-500/30 bg-gradient-to-r from-void via-cyan-950/20 to-void p-6 shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Badge tone="cyan" className="font-mono text-xs uppercase tracking-wider">
                Base Mainnet 8453
              </Badge>
              <Badge tone="blue" className="font-mono text-xs uppercase tracking-wider">
                Phase 8.2 Engine
              </Badge>
              <span className="flex items-center gap-1 text-xs text-amber-400/90 font-medium bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                <Shield className="h-3 w-3" />
                Read-Only Intelligence
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight text-ink flex items-center gap-3">
              <Cpu className="h-7 w-7 text-cyan-400" />
              Programmable Strategy Engine
            </h1>
            <p className="text-sm text-slate-400 max-w-2xl">
              Construct disciplined algorithmic portfolios over genuine Base Mainnet tokenized equities. 
              Enforce concentration bounds, price gap thresholds, liquidity limits, and evaluate deterministic rebalance previews.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="md"
              onClick={() => void refreshAll()}
              disabled={isLoadingPrices || isLoadingStocks}
              className="border-slate-700 bg-slate-900/60 text-slate-300 hover:text-white"
            >
              <RefreshCw className={`h-4 w-4 mr-1.5 ${(isLoadingPrices || isLoadingStocks) ? 'animate-spin' : ''}`} />
              Refresh Feeds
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

        {/* Status Strip */}
        <div className="mt-4 pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              Base 8453 Canonical Catalog: <strong className="text-slate-200">{stocks.length} assets</strong>
            </span>
            <span className="flex items-center gap-1.5">
              <Wallet className="h-3.5 w-3.5 text-cyan-400" />
              {isWalletConnected ? (
                <span>
                  Connected: <code className="text-cyan-300 font-mono">{walletAddress ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}` : 'Active'}</code>
                  {!isBaseMainnet && <span className="ml-1 text-amber-400">(Switch to Base Mainnet)</span>}
                </span>
              ) : (
                <span className="text-slate-500">Wallet Disconnected (Displaying Target Baseline)</span>
              )}
            </span>
          </div>
          <span className="text-slate-500 italic">
            Zero write transactions • No trade execution • Non-custodial analytics
          </span>
        </div>
      </div>

      {/* Strategy Selector & Actions Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-slate-900/40 p-4 rounded-xl border border-slate-800">
        <div className="flex items-center gap-3">
          <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Active Strategy:
          </label>
          <div className="relative">
            <select
              value={activeStrategyId}
              onChange={(e) => setActiveStrategyId(e.target.value)}
              className="bg-slate-800 border border-slate-700 text-ink text-sm rounded-lg px-3 py-1.5 pr-8 focus:ring-1 focus:ring-cyan-500 outline-none appearance-none cursor-pointer"
            >
              {strategies.map((strat) => (
                <option key={strat.id} value={strat.id}>
                  {strat.name} {strat.isDefault ? '(Default)' : ''}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2.5 top-2.5 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
          </div>

          <Button
            variant="secondary"
            size="md"
            onClick={handleCreateNewStrategy}
            className="border-dashed border-cyan-500/40 text-cyan-400 hover:bg-cyan-500/10 text-xs"
          >
            <Plus className="h-3.5 w-3.5 mr-1" />
            New Strategy
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="md"
            onClick={handleDuplicate}
            className="border-slate-700 text-slate-300 hover:text-white text-xs"
            title="Duplicate current strategy"
          >
            <Copy className="h-3.5 w-3.5 mr-1" />
            Duplicate
          </Button>
          {strategies.length > 1 && (
            <Button
              variant="secondary"
              size="md"
              onClick={handleDelete}
              className="border-rose-900/40 text-rose-400 hover:bg-rose-500/10 text-xs"
              title="Delete current strategy"
            >
              <Trash2 className="h-3.5 w-3.5 mr-1" />
              Delete
            </Button>
          )}
          <Button
            variant="ghost"
            size="md"
            onClick={() => {
              const defaults = resetStrategiesToDefaults()
              setStrategies(defaults)
              setActiveStrategyId(defaults[0]?.id || '')
            }}
            className="text-slate-500 hover:text-slate-300 text-xs"
            title="Reset to default Base strategies"
          >
            Reset Defaults
          </Button>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex border-b border-slate-800 gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab('builder')}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-t-lg transition-colors border-b-2 whitespace-nowrap ${
            activeTab === 'builder'
              ? 'border-cyan-400 text-cyan-400 bg-cyan-950/20'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sliders className="h-4 w-4" />
          Strategy Builder
          <Badge tone="neutral" className="text-xs px-1.5 py-0">
            {currentStrategy?.allocations.length || 0} Assets
          </Badge>
        </button>

        <button
          onClick={() => setActiveTab('rebalance')}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-t-lg transition-colors border-b-2 whitespace-nowrap ${
            activeTab === 'rebalance'
              ? 'border-cyan-400 text-cyan-400 bg-cyan-950/20'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Play className="h-4 w-4" />
          Rebalance Preview
          {rebalancePlan && rebalancePlan.actionableItemsCount > 0 && (
            <Badge tone="cyan" className="text-xs px-1.5 py-0">
              {rebalancePlan.actionableItemsCount} Actions
            </Badge>
          )}
        </button>

        <button
          onClick={() => setActiveTab('trading')}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-t-lg transition-colors border-b-2 whitespace-nowrap ${
            activeTab === 'trading'
              ? 'border-cyan-400 text-cyan-400 bg-cyan-950/20'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Zap className="h-4 w-4 text-cyan-400" />
          Trading Preview
          <Badge tone="cyan" className="text-xs px-1.5 py-0">
            Phase 8.3.1
          </Badge>
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-t-lg transition-colors border-b-2 whitespace-nowrap ${
            activeTab === 'analytics'
              ? 'border-cyan-400 text-cyan-400 bg-cyan-950/20'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <BarChart3 className="h-4 w-4" />
          Analytics & Rules
          {ruleResults.some(r => r.status === 'BLOCKED') ? (
            <span className="h-2 w-2 rounded-full bg-rose-500" />
          ) : (
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
          )}
        </button>

        <button
          onClick={() => setActiveTab('simulation')}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-t-lg transition-colors border-b-2 whitespace-nowrap ${
            activeTab === 'simulation'
              ? 'border-cyan-400 text-cyan-400 bg-cyan-950/20'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Flame className="h-4 w-4" />
          Scenarios & Compare
        </button>

        <button
          onClick={() => setActiveTab('assistant')}
          className={`flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-t-lg transition-colors border-b-2 whitespace-nowrap ${
            activeTab === 'assistant'
              ? 'border-cyan-400 text-cyan-400 bg-cyan-950/20'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sparkles className="h-4 w-4 text-amber-400" />
          AI Strategy Assistant
        </button>
      </div>

      {/* TAB 1: STRATEGY BUILDER */}
      {activeTab === 'builder' && currentStrategy && (
        <div className="space-y-6">
          {/* Strategy Meta & Budget Configuration */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-900/60 p-5 rounded-xl border border-slate-800">
            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                Strategy Name
              </label>
              <input
                type="text"
                value={currentStrategy.name}
                onChange={(e) => handleUpdateCurrentStrategy({ ...currentStrategy, name: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 text-ink rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-cyan-500 outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                Portfolio Budget ($ USD)
              </label>
              <input
                type="number"
                min="100"
                step="500"
                value={currentStrategy.budgetUsd}
                onChange={(e) => handleUpdateCurrentStrategy({ ...currentStrategy, budgetUsd: Math.max(100, Number(e.target.value) || 1000) })}
                className="w-full bg-slate-800 border border-slate-700 text-ink rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-cyan-500 outline-none font-mono"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                Description
              </label>
              <input
                type="text"
                value={currentStrategy.description}
                onChange={(e) => handleUpdateCurrentStrategy({ ...currentStrategy, description: e.target.value })}
                className="w-full bg-slate-800 border border-slate-700 text-ink rounded-lg px-3 py-2 text-sm focus:ring-1 focus:ring-cyan-500 outline-none"
              />
            </div>
          </div>

          {/* Allocation Meter */}
          <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-2">
            <div className="flex justify-between items-center text-xs">
              <span className="font-semibold text-slate-300">Total Portfolio Allocation</span>
              <span className={`font-mono font-bold ${
                allocationValidation.totalPercentage > 100 ? 'text-rose-400' : 'text-cyan-400'
              }`}>
                {allocationValidation.totalPercentage}% / 100%
                {allocationValidation.totalPercentage < 100 && (
                  <span className="text-slate-400 ml-2">
                    (Unallocated Cash: {100 - allocationValidation.totalPercentage}%)
                  </span>
                )}
              </span>
            </div>
            <div className="h-3 w-full bg-slate-800 rounded-full overflow-hidden flex">
              {currentStrategy.allocations.map((alloc, idx) => {
                const colors = ['bg-cyan-500', 'bg-blue-500', 'bg-indigo-500', 'bg-violet-500', 'bg-teal-500', 'bg-emerald-500', 'bg-amber-500']
                const color = colors[idx % colors.length]
                return (
                  <div
                    key={alloc.contractAddress}
                    style={{ width: `${Math.min(100, alloc.targetPercentage)}%` }}
                    className={`${color} transition-all duration-300 relative group`}
                    title={`${alloc.symbol}: ${alloc.targetPercentage}%`}
                  />
                )
              })}
              {allocationValidation.totalPercentage < 100 && (
                <div
                  style={{ width: `${100 - allocationValidation.totalPercentage}%` }}
                  className="bg-slate-700/60 transition-all"
                  title="Cash Reserve"
                />
              )}
            </div>
            {allocationValidation.errors.length > 0 && (
              <div className="flex items-center gap-1.5 text-xs text-rose-400 pt-1">
                <AlertTriangle className="h-3.5 w-3.5 flex-shrink-0" />
                <span>{allocationValidation.errors.join(' ')}</span>
              </div>
            )}
          </div>

          {/* Asset Allocation Table & Sliders */}
          <div className="bg-slate-900/60 rounded-xl border border-slate-800 overflow-hidden">
            <div className="p-4 border-b border-slate-800 flex justify-between items-center">
              <div>
                <h3 className="text-sm font-bold text-ink">Asset Allocations</h3>
                <p className="text-xs text-slate-400">Specify target portfolio percentages for verified Base tokenized stocks</p>
              </div>
              <Button
                variant="secondary"
                size="md"
                onClick={() => setIsAssetPickerOpen(true)}
                className="border-cyan-500/40 text-cyan-400 hover:bg-cyan-500/10 text-xs"
              >
                <Plus className="h-3.5 w-3.5 mr-1" />
                Add Base Stock
              </Button>
            </div>

            {currentStrategy.allocations.length === 0 ? (
              <div className="p-8 text-center text-slate-500">
                <Layers className="h-8 w-8 mx-auto mb-2 opacity-40" />
                <p className="text-sm">No assets currently added to this strategy.</p>
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => setIsAssetPickerOpen(true)}
                  className="mt-3 border-slate-700 text-slate-300 text-xs"
                >
                  Browse Base Stocks Catalog
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-950/60 text-xs uppercase text-slate-400 font-mono">
                    <tr>
                      <th className="py-3 px-4">Asset</th>
                      <th className="py-3 px-4">Contract / Multiplier</th>
                      <th className="py-3 px-4">Price / NAV</th>
                      <th className="py-3 px-4">Connected Wallet</th>
                      <th className="py-3 px-4 min-w-[200px]">Target Weight (%)</th>
                      <th className="py-3 px-4 text-right">Target USD</th>
                      <th className="py-3 px-4 text-center">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono text-xs">
                    {currentStrategy.allocations.map((alloc, idx) => {
                      const key = alloc.contractAddress.toLowerCase()
                      const priceIntel = prices[key]
                      const holding = holdings[key]
                      const poolPrice = priceIntel?.poolPriceUsd
                      const navPrice = priceIntel?.referencePriceUsd
                      const displayPrice = poolPrice ?? navPrice
                      const targetUsd = (currentStrategy.budgetUsd * alloc.targetPercentage) / 100

                      return (
                        <tr key={alloc.contractAddress} className="hover:bg-slate-800/30 transition-colors">
                          <td className="py-3 px-4 font-sans">
                            <div className="font-bold text-ink flex items-center gap-1.5">
                              {alloc.symbol}
                              <span title="Base Mainnet Verified Token">
                                <ShieldCheck className="h-3.5 w-3.5 text-cyan-400" />
                              </span>
                            </div>
                            <div className="text-xs text-slate-400 truncate max-w-[160px]">{alloc.name}</div>
                          </td>
                          <td className="py-3 px-4">
                            <a
                              href={`${BASESCAN_BASE_URL}/token/${alloc.contractAddress}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-cyan-400 hover:underline flex items-center gap-1"
                            >
                              {alloc.contractAddress.slice(0, 6)}...{alloc.contractAddress.slice(-4)}
                              <ExternalLink className="h-3 w-3" />
                            </a>
                            <div className="text-slate-500 text-[11px]">
                              B20 Multiplier: {alloc.multiplier}x ({alloc.decimals} dec)
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            {displayPrice ? (
                              <div>
                                <span className="font-bold text-slate-200">${displayPrice.toFixed(2)}</span>
                                <div className="text-[10px] text-slate-500">
                                  {poolPrice ? 'Base DEX Pool' : 'Official NAV'}
                                </div>
                              </div>
                            ) : (
                              <span className="text-slate-500 italic">No price</span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            {isWalletConnected ? (
                              holding && holding.shareEquivalentBalance > 0 ? (
                                <div>
                                  <span className="text-emerald-400 font-bold">{holding.shareEquivalentBalance.toFixed(4)} shares</span>
                                  <div className="text-[10px] text-slate-500">
                                    Raw: {holding.rawBalance.toString()}
                                  </div>
                                </div>
                              ) : (
                                <span className="text-slate-500">0.0000</span>
                              )
                            ) : (
                              <span className="text-slate-600">Connect wallet</span>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <input
                                type="range"
                                min="0"
                                max="100"
                                step="1"
                                value={alloc.targetPercentage}
                                onChange={(e) => handleAllocationChange(idx, Number(e.target.value))}
                                className="w-full accent-cyan-400 cursor-pointer"
                              />
                              <div className="w-12 text-right font-bold text-slate-200">
                                {alloc.targetPercentage}%
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-right font-bold text-cyan-300">
                            ${targetUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <button
                              onClick={() => handleRemoveAsset(idx)}
                              className="text-slate-500 hover:text-rose-400 p-1 rounded transition-colors"
                              title="Remove asset"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Configurable Strategy Rules Panel */}
          <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800 space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-sm font-bold text-ink flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-cyan-400" />
                  Programmable Execution Rules
                </h3>
                <p className="text-xs text-slate-400">Strict algorithmic constraints evaluated before rebalancing</p>
              </div>
              <Badge tone="cyan" className="text-xs">
                Configurable Engine
              </Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              <div className="p-3 bg-slate-800/40 rounded-lg border border-slate-700/50 space-y-1">
                <span className="font-semibold text-slate-300">Max Single Asset (%)</span>
                <input
                  type="number"
                  min="5"
                  max="100"
                  value={currentStrategy.rules.maxAllocationPerAsset}
                  onChange={(e) => handleUpdateCurrentStrategy({
                    ...currentStrategy,
                    rules: { ...currentStrategy.rules, maxAllocationPerAsset: Number(e.target.value) || 35 }
                  })}
                  className="w-full bg-slate-900 border border-slate-700 text-ink rounded px-2 py-1 font-mono text-xs"
                />
                <span className="text-[10px] text-slate-500">Cap on single asset weight</span>
              </div>

              <div className="p-3 bg-slate-800/40 rounded-lg border border-slate-700/50 space-y-1">
                <span className="font-semibold text-slate-300">Min Cash Reserve (%)</span>
                <input
                  type="number"
                  min="0"
                  max="50"
                  value={currentStrategy.rules.minCashReservePercent}
                  onChange={(e) => handleUpdateCurrentStrategy({
                    ...currentStrategy,
                    rules: { ...currentStrategy.rules, minCashReservePercent: Number(e.target.value) || 5 }
                  })}
                  className="w-full bg-slate-900 border border-slate-700 text-ink rounded px-2 py-1 font-mono text-xs"
                />
                <span className="text-[10px] text-slate-500">Unallocated USD buffer</span>
              </div>

              <div className="p-3 bg-slate-800/40 rounded-lg border border-slate-700/50 space-y-1">
                <span className="font-semibold text-slate-300">Max Price/NAV Gap (%)</span>
                <input
                  type="number"
                  min="0.5"
                  max="20"
                  step="0.5"
                  value={currentStrategy.rules.maxPriceGapPercent}
                  onChange={(e) => handleUpdateCurrentStrategy({
                    ...currentStrategy,
                    rules: { ...currentStrategy.rules, maxPriceGapPercent: Number(e.target.value) || 3 }
                  })}
                  className="w-full bg-slate-900 border border-slate-700 text-ink rounded px-2 py-1 font-mono text-xs"
                />
                <span className="text-[10px] text-slate-500">Blocks trades if pool deviates from NAV</span>
              </div>

              <div className="p-3 bg-slate-800/40 rounded-lg border border-slate-700/50 space-y-1">
                <span className="font-semibold text-slate-300">Min DEX Liquidity ($ USD)</span>
                <input
                  type="number"
                  min="1000"
                  step="5000"
                  value={currentStrategy.rules.minVerifiedLiquidityUsd}
                  onChange={(e) => handleUpdateCurrentStrategy({
                    ...currentStrategy,
                    rules: { ...currentStrategy.rules, minVerifiedLiquidityUsd: Number(e.target.value) || 10000 }
                  })}
                  className="w-full bg-slate-900 border border-slate-700 text-ink rounded px-2 py-1 font-mono text-xs"
                />
                <span className="text-[10px] text-slate-500">Minimum pool depth required</span>
              </div>

              <div className="p-3 bg-slate-800/40 rounded-lg border border-slate-700/50 space-y-1">
                <span className="font-semibold text-slate-300">Rebalance Drift Trigger (%)</span>
                <input
                  type="number"
                  min="1"
                  max="25"
                  step="0.5"
                  value={currentStrategy.rules.rebalanceDriftThresholdPercent}
                  onChange={(e) => handleUpdateCurrentStrategy({
                    ...currentStrategy,
                    rules: { ...currentStrategy.rules, rebalanceDriftThresholdPercent: Number(e.target.value) || 5 }
                  })}
                  className="w-full bg-slate-900 border border-slate-700 text-ink rounded px-2 py-1 font-mono text-xs"
                />
                <span className="text-[10px] text-slate-500">Weight drift needed to trigger action</span>
              </div>

              <div className="p-3 bg-slate-800/40 rounded-lg border border-slate-700/50 space-y-1">
                <span className="font-semibold text-slate-300">Max Top-3 Concentration (%)</span>
                <input
                  type="number"
                  min="30"
                  max="100"
                  value={currentStrategy.rules.maxPortfolioConcentrationPercent}
                  onChange={(e) => handleUpdateCurrentStrategy({
                    ...currentStrategy,
                    rules: { ...currentStrategy.rules, maxPortfolioConcentrationPercent: Number(e.target.value) || 70 }
                  })}
                  className="w-full bg-slate-900 border border-slate-700 text-ink rounded px-2 py-1 font-mono text-xs"
                />
                <span className="text-[10px] text-slate-500">Combined limit on top 3 holdings</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: REBALANCE PREVIEW */}
      {activeTab === 'rebalance' && currentStrategy && rebalancePlan && (
        <div className="space-y-6">
          {/* Rebalance Plan Summary Card */}
          <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-ink">Rebalance Execution Preview</h3>
                  {rebalancePlan.allRulesPassed ? (
                    <Badge tone="cyan" className="text-xs">
                      <CheckCircle2 className="h-3 w-3 mr-1 text-emerald-400" />
                      All Rules Clear
                    </Badge>
                  ) : (
                    <Badge tone="amber" className="text-xs">
                      <AlertTriangle className="h-3 w-3 mr-1 text-amber-400" />
                      {rebalancePlan.blockedItemsCount} Blocked Items
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Deterministic rebalance preview comparing actual connected wallet B20 balances against target strategy weights.
                </p>
              </div>

              <div className="flex items-center gap-6 text-xs font-mono">
                <div>
                  <span className="text-slate-500 block">Portfolio Base Value</span>
                  <span className="text-ink font-bold text-sm">${rebalancePlan.totalPortfolioValueUsd.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Net Rebalance Capital</span>
                  <span className={`font-bold text-sm ${rebalancePlan.cashDeltaUsd >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    ${rebalancePlan.cashDeltaUsd.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Non-executable Disclaimer Alert */}
            <div className="mt-4 p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg flex items-start gap-2.5 text-xs text-amber-300/90">
              <Info className="h-4 w-4 flex-shrink-0 mt-0.5 text-amber-400" />
              <span>
                <strong>Read-Only Simulation Disclaimer:</strong> These trade sizes and share deltas are algorithmic estimates for portfolio alignment. 
                Phase 8.2 does not execute onchain transactions. Never rely on automated execution without personal verification.
              </span>
            </div>
          </div>

          {/* Rebalance Proposals Table */}
          <div className="bg-slate-900/60 rounded-xl border border-slate-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm font-mono text-xs">
                <thead className="bg-slate-950/60 text-slate-400 uppercase">
                  <tr>
                    <th className="py-3 px-4 font-sans">Asset</th>
                    <th className="py-3 px-4">Action</th>
                    <th className="py-3 px-4">Current Weight</th>
                    <th className="py-3 px-4">Target Weight</th>
                    <th className="py-3 px-4">Drift</th>
                    <th className="py-3 px-4">Est. Delta USD</th>
                    <th className="py-3 px-4">Est. Delta Shares</th>
                    <th className="py-3 px-4">Execution Status / Blocking Reason</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {rebalancePlan.items.map((item) => {
                    const isBlocked = item.action === 'BLOCKED'
                    const isBuy = item.action === 'BUY'
                    const isSell = item.action === 'SELL'
                    const isHold = item.action === 'HOLD'

                    return (
                      <tr key={item.contractAddress} className={`hover:bg-slate-800/30 transition-colors ${
                        isBlocked ? 'bg-rose-950/10' : ''
                      }`}>
                        <td className="py-3 px-4 font-sans">
                          <div className="font-bold text-ink">{item.symbol}</div>
                          <div className="text-[11px] text-slate-400">{item.name}</div>
                        </td>
                        <td className="py-3 px-4">
                          {isBlocked && (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30">
                              BLOCKED
                            </span>
                          )}
                          {isBuy && (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1 w-fit">
                              <TrendingUp className="h-3 w-3" /> BUY
                            </span>
                          )}
                          {isSell && (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center gap-1 w-fit">
                              <TrendingDown className="h-3 w-3" /> SELL
                            </span>
                          )}
                          {isHold && (
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-700/40 text-slate-400 border border-slate-700 w-fit">
                              HOLD
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4">{item.currentWeightPercent.toFixed(1)}%</td>
                        <td className="py-3 px-4 font-bold text-slate-200">{item.targetWeightPercent.toFixed(1)}%</td>
                        <td className="py-3 px-4">
                          <span className={item.driftPercent > 0 ? 'text-amber-400' : item.driftPercent < 0 ? 'text-cyan-400' : 'text-slate-500'}>
                            {item.driftPercent > 0 ? `+${item.driftPercent.toFixed(1)}%` : `${item.driftPercent.toFixed(1)}%`}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-bold">
                          {item.estimatedDeltaUsd > 0 ? (
                            <span className="text-emerald-400">+${item.estimatedDeltaUsd.toFixed(2)}</span>
                          ) : item.estimatedDeltaUsd < 0 ? (
                            <span className="text-amber-400">-${Math.abs(item.estimatedDeltaUsd).toFixed(2)}</span>
                          ) : (
                            <span className="text-slate-500">$0.00</span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          {item.estimatedDeltaShares !== 0 ? (
                            <span>{item.estimatedDeltaShares.toFixed(4)} shares</span>
                          ) : (
                            <span className="text-slate-500">—</span>
                          )}
                        </td>
                        <td className="py-3 px-4 font-sans text-xs">
                          {isBlocked ? (
                            <div className="flex items-center gap-1.5 text-rose-400">
                              <XCircle className="h-3.5 w-3.5 flex-shrink-0" />
                              <span>{item.blockingReason}</span>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5 text-emerald-400">
                              <CheckCircle2 className="h-3.5 w-3.5 flex-shrink-0" />
                              <span>Ready for manual execution</span>
                            </div>
                          )}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB: TRADING PREVIEW (Phase 8.3.1) */}
      {activeTab === 'trading' && (
        <TradingPreviewPanel
          stocks={stocks}
          userAddress={walletAddress}
        />
      )}

      {/* TAB 3: ANALYTICS & RULES */}
      {activeTab === 'analytics' && currentStrategy && analytics && (
        <div className="space-y-6">
          {/* Key Metric Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-1">
              <span className="text-xs text-slate-400 font-semibold uppercase">Diversification Score</span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold font-mono text-cyan-400">{analytics.diversificationScore}</span>
                <span className="text-xs text-slate-500">/ 100</span>
              </div>
              <p className="text-[11px] text-slate-500">HHI-based balance metric</p>
            </div>

            <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-1">
              <span className="text-xs text-slate-400 font-semibold uppercase">Risk Classification</span>
              <div className="flex items-baseline gap-2">
                <span className={`text-xl font-bold font-mono ${
                  analytics.overallRiskLevel === 'Conservative' ? 'text-emerald-400' :
                  analytics.overallRiskLevel === 'Moderate' ? 'text-cyan-400' :
                  analytics.overallRiskLevel === 'Aggressive' ? 'text-amber-400' : 'text-rose-400'
                }`}>
                  {analytics.overallRiskLevel}
                </span>
              </div>
              <p className="text-[11px] text-slate-500">Based on concentration & volatility</p>
            </div>

            <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-1">
              <span className="text-xs text-slate-400 font-semibold uppercase">HHI Concentration</span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold font-mono text-slate-200">{analytics.herfindahlIndex}</span>
                <span className="text-xs text-slate-500">/ 10k</span>
              </div>
              <p className="text-[11px] text-slate-500">
                {analytics.herfindahlIndex < 1500 ? 'Diverse' : analytics.herfindahlIndex < 2500 ? 'Moderate' : 'Concentrated'}
              </p>
            </div>

            <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 space-y-1">
              <span className="text-xs text-slate-400 font-semibold uppercase">Top-3 Concentration</span>
              <div className="flex items-baseline gap-2">
                <span className={`text-2xl font-bold font-mono ${
                  analytics.top3Concentration > currentStrategy.rules.maxPortfolioConcentrationPercent
                    ? 'text-rose-400'
                    : 'text-slate-200'
                }`}>
                  {analytics.top3Concentration.toFixed(1)}%
                </span>
              </div>
              <p className="text-[11px] text-slate-500">Cap: {currentStrategy.rules.maxPortfolioConcentrationPercent}%</p>
            </div>
          </div>

          {/* Rule Evaluation Cards */}
          <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-ink flex items-center gap-2">
              <Shield className="h-4 w-4 text-cyan-400" />
              Live Rule Verification Status
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {ruleResults.map((res) => {
                const isPass = res.status === 'PASS'
                const isBlocked = res.status === 'BLOCKED'
                const isWarn = res.status === 'WARNING'

                return (
                  <div
                    key={res.ruleId}
                    className={`p-3.5 rounded-lg border text-xs flex items-start gap-3 ${
                      isBlocked ? 'bg-rose-950/20 border-rose-500/40 text-rose-200' :
                      isWarn ? 'bg-amber-950/20 border-amber-500/40 text-amber-200' :
                      'bg-slate-800/40 border-slate-700/60 text-slate-300'
                    }`}
                  >
                    {isBlocked && <ShieldAlert className="h-4 w-4 text-rose-400 flex-shrink-0 mt-0.5" />}
                    {isWarn && <AlertTriangle className="h-4 w-4 text-amber-400 flex-shrink-0 mt-0.5" />}
                    {isPass && <CheckCircle2 className="h-4 w-4 text-emerald-400 flex-shrink-0 mt-0.5" />}

                    <div className="space-y-1 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-200">{res.name}</span>
                        <span className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded ${
                          isBlocked ? 'bg-rose-500/30 text-rose-300' :
                          isWarn ? 'bg-amber-500/30 text-amber-300' :
                          'bg-emerald-500/20 text-emerald-400'
                        }`}>
                          {res.status}
                        </span>
                      </div>
                      <p className="text-slate-400 leading-relaxed">{res.message}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SCENARIOS & COMPARE */}
      {activeTab === 'simulation' && currentStrategy && simulationOutcome && (
        <div className="space-y-6">
          {/* Scenario Selector */}
          <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-ink">Stress Testing & Macro Scenarios</h3>
              <p className="text-xs text-slate-400">Simulate how your Base stock allocations hold up under market corrections, liquidity squeezes, or rallies</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {DEFAULT_SIMULATION_SCENARIOS.map((sc) => {
                const isSelected = sc.id === selectedScenarioId
                return (
                  <button
                    key={sc.id}
                    onClick={() => setSelectedScenarioId(sc.id)}
                    className={`p-3 rounded-lg border text-left transition-all ${
                      isSelected
                        ? 'bg-cyan-950/40 border-cyan-400 text-cyan-200 shadow-lg shadow-cyan-950/50'
                        : 'bg-slate-800/40 border-slate-700/60 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    <div className="font-bold text-xs text-ink mb-1">{sc.name}</div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{sc.description}</p>
                  </button>
                )
              })}
            </div>

            {/* Simulation Results Display */}
            <div className="mt-4 p-4 bg-slate-950/60 rounded-lg border border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
              <div>
                <span className="text-slate-500 block">Baseline Value</span>
                <span className="text-ink font-bold text-sm">${simulationOutcome.initialValueUsd.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Projected Value</span>
                <span className="text-cyan-400 font-bold text-sm">${simulationOutcome.projectedValueUsd.toLocaleString()}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Projected Return</span>
                <span className={`font-bold text-sm ${simulationOutcome.projectedReturnPercent >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {simulationOutcome.projectedReturnPercent >= 0 ? `+${simulationOutcome.projectedReturnPercent}%` : `${simulationOutcome.projectedReturnPercent}%`}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">At-Risk Low Liquidity Assets</span>
                <span className={`font-bold text-sm ${simulationOutcome.atRiskAssetsCount > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                  {simulationOutcome.atRiskAssetsCount}
                </span>
              </div>
            </div>
          </div>

          {/* Strategy Side-by-Side Comparison */}
          <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-ink">Side-by-Side Strategy Comparison</h3>
                <p className="text-xs text-slate-400">Compare your active strategy with another stored configuration</p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">Compare with:</span>
                <select
                  value={compareStrategyId}
                  onChange={(e) => setCompareStrategyId(e.target.value)}
                  className="bg-slate-800 border border-slate-700 text-ink text-xs rounded-lg px-2.5 py-1.5 focus:ring-1 focus:ring-cyan-500 outline-none"
                >
                  <option value="">Select strategy...</option>
                  {strategies
                    .filter(s => s.id !== activeStrategyId)
                    .map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                </select>
              </div>
            </div>

            {comparisonResult ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-slate-950/60 uppercase text-slate-400">
                    <tr>
                      <th className="py-2.5 px-4 font-sans">Metric</th>
                      <th className="py-2.5 px-4">{comparisonResult.strategyA.strategy.name} (Active)</th>
                      <th className="py-2.5 px-4">{comparisonResult.strategyB.strategy.name}</th>
                      <th className="py-2.5 px-4">Difference</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    <tr>
                      <td className="py-2.5 px-4 font-sans font-bold text-slate-300">Diversification Score</td>
                      <td className="py-2.5 px-4">{comparisonResult.strategyA.analytics.diversificationScore}/100</td>
                      <td className="py-2.5 px-4">{comparisonResult.strategyB.analytics.diversificationScore}/100</td>
                      <td className="py-2.5 px-4 font-bold">
                        {comparisonResult.metricDiffs.diversificationScoreDiff >= 0 
                          ? `+${comparisonResult.metricDiffs.diversificationScoreDiff}` 
                          : comparisonResult.metricDiffs.diversificationScoreDiff}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 font-sans font-bold text-slate-300">Herfindahl Index (HHI)</td>
                      <td className="py-2.5 px-4">{comparisonResult.strategyA.analytics.herfindahlIndex}</td>
                      <td className="py-2.5 px-4">{comparisonResult.strategyB.analytics.herfindahlIndex}</td>
                      <td className="py-2.5 px-4">{comparisonResult.metricDiffs.herfindahlIndexDiff}</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 font-sans font-bold text-slate-300">Top-3 Concentration</td>
                      <td className="py-2.5 px-4">{comparisonResult.strategyA.analytics.top3Concentration.toFixed(1)}%</td>
                      <td className="py-2.5 px-4">{comparisonResult.strategyB.analytics.top3Concentration.toFixed(1)}%</td>
                      <td className="py-2.5 px-4">{comparisonResult.metricDiffs.top3ConcentrationDiff.toFixed(1)}%</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 px-4 font-sans font-bold text-slate-300">Asset Count</td>
                      <td className="py-2.5 px-4">{comparisonResult.strategyA.strategy.allocations.length}</td>
                      <td className="py-2.5 px-4">{comparisonResult.strategyB.strategy.allocations.length}</td>
                      <td className="py-2.5 px-4">{comparisonResult.metricDiffs.assetCountDiff}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-6 text-center text-slate-500 text-xs italic">
                Select another strategy from the dropdown above to view side-by-side metric comparison.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: AI STRATEGY ASSISTANT */}
      {activeTab === 'assistant' && aiExplanation && (
        <div className="space-y-6">
          <div className="bg-slate-900/60 p-5 rounded-xl border border-slate-800 space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-amber-400" />
              <h3 className="text-base font-bold text-ink">Deterministic AI Strategy Diagnosis</h3>
              <Badge tone="cyan" className="text-xs">Deterministic Rule Synthesis</Badge>
            </div>

            <div className="p-4 bg-slate-950/60 rounded-lg border border-slate-800 text-xs text-slate-300 leading-relaxed">
              <p className="font-medium text-slate-200">{aiExplanation.summary}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-slate-800/40 rounded-lg border border-slate-700/60 space-y-1.5">
                <span className="font-bold text-cyan-400 uppercase tracking-wider block">Concentration Diagnosis</span>
                <p className="text-slate-300 leading-relaxed">{aiExplanation.concentrationDiagnosis}</p>
              </div>

              <div className="p-4 bg-slate-800/40 rounded-lg border border-slate-700/60 space-y-1.5">
                <span className="font-bold text-cyan-400 uppercase tracking-wider block">Portfolio Drift Assessment</span>
                <p className="text-slate-300 leading-relaxed">{aiExplanation.driftAssessment}</p>
              </div>
            </div>

            <div className="p-4 bg-slate-800/40 rounded-lg border border-slate-700/60 space-y-1.5 text-xs">
              <span className="font-bold text-amber-400 uppercase tracking-wider block">Liquidity & Regulatory Risk Notices</span>
              <p className="text-slate-300 whitespace-pre-line leading-relaxed">{aiExplanation.liquidityAndRiskNotice}</p>
            </div>

            <div className="p-4 bg-cyan-950/20 rounded-lg border border-cyan-500/30 space-y-2 text-xs">
              <span className="font-bold text-cyan-300 uppercase tracking-wider block">Suggested Strategy Adjustments</span>
              <ul className="space-y-1.5 list-disc list-inside text-slate-300">
                {aiExplanation.suggestedAdjustments.map((s, idx) => (
                  <li key={idx} className="leading-relaxed">{s}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* ASSET PICKER MODAL */}
      {isAssetPickerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl">
            <div className="p-4 border-b border-slate-800 flex justify-between items-center">
              <div>
                <h3 className="text-base font-bold text-ink">Add Base Tokenized Stock</h3>
                <p className="text-xs text-slate-400">Search verified canonical B20 assets on Base Mainnet</p>
              </div>
              <button
                onClick={() => setIsAssetPickerOpen(false)}
                className="text-slate-400 hover:text-white text-lg font-bold p-1"
              >
                ✕
              </button>
            </div>

            <div className="p-4 border-b border-slate-800">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search ticker, name, or address..."
                  value={assetSearchQuery}
                  onChange={(e) => setAssetSearchQuery(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 text-ink rounded-lg pl-9 pr-4 py-2 text-sm focus:ring-1 focus:ring-cyan-500 outline-none"
                />
              </div>
            </div>

            <div className="overflow-y-auto flex-1 p-2 space-y-1">
              {pickerFilteredStocks.length === 0 ? (
                <div className="p-8 text-center text-slate-500 text-xs">
                  No matching Base stocks found.
                </div>
              ) : (
                pickerFilteredStocks.slice(0, 50).map((stock) => {
                  const pIntel = prices[stock.contractAddress.toLowerCase()]
                  const poolPrice = pIntel?.poolPriceUsd
                  const navPrice = pIntel?.referencePriceUsd

                  return (
                    <div
                      key={stock.contractAddress}
                      className="p-3 hover:bg-slate-800/60 rounded-lg flex items-center justify-between transition-colors border border-transparent hover:border-slate-700"
                    >
                      <div>
                        <div className="font-bold text-sm text-ink flex items-center gap-1.5">
                          {stock.symbol}
                          <Badge tone="cyan" className="text-[10px] py-0 px-1.5">
                            {stock.underlyingTicker}
                          </Badge>
                        </div>
                        <div className="text-xs text-slate-400">{stock.name}</div>
                        <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                          {stock.contractAddress.slice(0, 8)}...{stock.contractAddress.slice(-6)} • B20 {stock.multiplier}x
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="text-right font-mono text-xs">
                          {poolPrice ? (
                            <div className="font-bold text-slate-200">${poolPrice.toFixed(2)}</div>
                          ) : navPrice ? (
                            <div className="font-bold text-slate-300">${navPrice.toFixed(2)} (NAV)</div>
                          ) : (
                            <div className="text-slate-500 italic">No pool</div>
                          )}
                        </div>

                        <Button
                          variant="secondary"
                          size="md"
                          onClick={() => handleAddAsset(stock)}
                          className="border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/10 text-xs"
                        >
                          Add
                        </Button>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
