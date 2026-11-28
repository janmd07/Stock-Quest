import { useMemo, useState } from 'react'
import { AlertCircle, CheckCircle2, DollarSign, Layers, Plus, RotateCcw, ShieldAlert, Sparkles, Trash2, XCircle } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { DEMO_STOCKS } from '@/data/stocks'
import {
  calculateDiversificationScore,
  calculateSectorBreakdown,
  calculateWeightedBeta,
} from '@/lib/lab/evaluationEngine'
import type { AllocationItem, PortfolioRescueScenario, StrategyMission } from '@/lib/lab/types'

interface PortfolioRescueWorkspaceProps {
  mission: StrategyMission
  onEvaluate: (allocations: AllocationItem[], cashPct: number) => void
  onCancel: () => void
}

export function PortfolioRescueWorkspace({
  mission,
  onEvaluate,
  onCancel,
}: PortfolioRescueWorkspaceProps) {
  const scenario = mission.rescueData as PortfolioRescueScenario

  // Local state initialized with mission's initial allocation & cash
  const [allocations, setAllocations] = useState<AllocationItem[]>(() => {
    return scenario.initialAllocations.map((a) => ({ ...a }))
  })

  const [cashPct, setCashPct] = useState<number>(() => {
    return Math.round((scenario.initialCash / scenario.totalBudget) * 100)
  })

  const [selectedStockToAdd, setSelectedStockToAdd] = useState<string>('')

  // Calculations
  const totalStockPct = useMemo(() => {
    return allocations.reduce((sum, a) => sum + (Number(a.percentage) || 0), 0)
  }, [allocations])

  const totalSum = totalStockPct + cashPct
  const isTotalValid = Math.abs(totalSum - 100) < 0.1

  const activeAllocations = useMemo(() => {
    return allocations.filter((a) => a.percentage > 0)
  }, [allocations])

  const divScore = useMemo(() => {
    return calculateDiversificationScore(activeAllocations, cashPct)
  }, [activeAllocations, cashPct])

  const weightedBeta = useMemo(() => {
    return calculateWeightedBeta(activeAllocations, cashPct)
  }, [activeAllocations, cashPct])

  const sectorBreakdown = useMemo(() => {
    return calculateSectorBreakdown(activeAllocations)
  }, [activeAllocations])

  // Constraints check
  const constraints = scenario.constraints
  const maxSingle = constraints.maxSingleStockPct || 25
  const minDistinct = constraints.minDistinctStocks || 5
  const isCountValid = activeAllocations.length >= minDistinct
  const isSingleCapValid = !activeAllocations.some((a) => a.percentage > maxSingle)

  const isSectorValid = useMemo(() => {
    if (!constraints.maxSectorPct) return true
    for (const [sec, maxCap] of Object.entries(constraints.maxSectorPct)) {
      if ((sectorBreakdown[sec] || 0) > maxCap) return false
    }
    return true
  }, [constraints.maxSectorPct, sectorBreakdown])

  const isCashValid = useMemo(() => {
    if (constraints.minCashPct !== undefined && cashPct < constraints.minCashPct) return false
    if (constraints.maxCashPct !== undefined && cashPct > constraints.maxCashPct) return false
    return true
  }, [constraints.minCashPct, constraints.maxCashPct, cashPct])

  const isDivValid = divScore >= (constraints.minDiversificationScore || 70)
  const isBetaValid = constraints.targetBetaMax ? weightedBeta <= constraints.targetBetaMax : true

  // Handlers
  const handleUpdateStockPct = (symbol: string, newPct: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(newPct)))
    setAllocations((prev) =>
      prev.map((item) => (item.symbol === symbol ? { ...item, percentage: clamped } : item)),
    )
  }

  const handleRemoveStock = (symbol: string) => {
    setAllocations((prev) => prev.filter((item) => item.symbol !== symbol))
  }

  const handleAddStock = () => {
    if (!selectedStockToAdd) return
    if (allocations.some((a) => a.symbol === selectedStockToAdd)) return
    setAllocations((prev) => [...prev, { symbol: selectedStockToAdd, percentage: 10 }])
    setSelectedStockToAdd('')
  }

  const handleReset = () => {
    setAllocations(scenario.initialAllocations.map((a) => ({ ...a })))
    setCashPct(Math.round((scenario.initialCash / scenario.totalBudget) * 100))
  }

  const handleSubmit = () => {
    onEvaluate(allocations, cashPct)
  }

  // Stocks available to add from allowed universe
  const availableToAdd = useMemo(() => {
    return scenario.allowedStockSymbols
      .filter((sym) => !allocations.some((a) => a.symbol === sym))
      .map((sym) => DEMO_STOCKS.find((s) => s.symbol === sym)!)
      .filter(Boolean)
  }, [scenario.allowedStockSymbols, allocations])

  return (
    <div className="space-y-6">
      {/* 1. Mission Briefing Banner */}
      <div className="holo rounded-xl border border-cyan-400/20 bg-gradient-to-r from-void via-night-950/70 to-void p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-cyan-300" />
            <h2 className="display text-lg font-bold uppercase tracking-wider text-white">
              Mission Objective: {mission.title}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <Badge tone="cyan">{mission.difficulty}</Badge>
            <span className="mono text-xs font-bold text-gain">+{mission.xpReward} XP Reward</span>
          </div>
        </div>

        <p className="mt-3 text-xs text-ink-2 leading-relaxed sm:text-sm">
          {mission.description}
        </p>

        {/* Live Constraints Checklist Grid */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6 text-[11px] mono">
          {/* Total 100% */}
          <div
            className={`rounded-lg border p-2 flex items-center justify-between ${
              isTotalValid ? 'border-gain/30 bg-gain/5 text-gain' : 'border-loss/30 bg-loss/5 text-loss'
            }`}
          >
            <span>Total: {Math.round(totalSum)}%</span>
            {isTotalValid ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
          </div>

          {/* Min Distinct */}
          <div
            className={`rounded-lg border p-2 flex items-center justify-between ${
              isCountValid ? 'border-gain/30 bg-gain/5 text-gain' : 'border-amber-400/30 bg-amber-400/5 text-amber-300'
            }`}
          >
            <span>Stocks: {activeAllocations.length}/{minDistinct}</span>
            {isCountValid ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
          </div>

          {/* Max Single Stock */}
          <div
            className={`rounded-lg border p-2 flex items-center justify-between ${
              isSingleCapValid ? 'border-gain/30 bg-gain/5 text-gain' : 'border-loss/30 bg-loss/5 text-loss'
            }`}
          >
            <span>Max Single ≤{maxSingle}%</span>
            {isSingleCapValid ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
          </div>

          {/* Sector Cap */}
          <div
            className={`rounded-lg border p-2 flex items-center justify-between ${
              isSectorValid ? 'border-gain/30 bg-gain/5 text-gain' : 'border-amber-400/30 bg-amber-400/5 text-amber-300'
            }`}
          >
            <span>Sector Limits</span>
            {isSectorValid ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
          </div>

          {/* Diversification Score */}
          <div
            className={`rounded-lg border p-2 flex items-center justify-between ${
              isDivValid ? 'border-gain/30 bg-gain/5 text-gain' : 'border-loss/30 bg-loss/5 text-loss'
            }`}
          >
            <span>Div Score ≥{constraints.minDiversificationScore || 70}</span>
            {isDivValid ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
          </div>

          {/* Cash Bounds */}
          <div
            className={`rounded-lg border p-2 flex items-center justify-between ${
              isCashValid ? 'border-gain/30 bg-gain/5 text-gain' : 'border-loss/30 bg-loss/5 text-loss'
            }`}
          >
            <span>Cash: {cashPct}%</span>
            {isCashValid ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
          </div>
        </div>
      </div>

      {/* 2. Main Workspace: Two Columns */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Interactive Allocation Sliders (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="holo rounded-xl border border-white/10 p-5 shadow-card">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-cyan-300" />
                <h3 className="display text-base font-bold uppercase text-white">
                  Portfolio Allocation Controls
                </h3>
              </div>
              <span className="mono text-xs text-ink-muted">
                Virtual Budget: ${scenario.totalBudget.toLocaleString()}
              </span>
            </div>

            {/* List of active allocations */}
            <div className="mt-4 space-y-3.5">
              {allocations.map((item) => {
                const stock = DEMO_STOCKS.find((s) => s.symbol === item.symbol)
                const dollarValue = (scenario.totalBudget * item.percentage) / 100
                const isOverCap = item.percentage > maxSingle

                return (
                  <div
                    key={item.symbol}
                    className={`rounded-xl border p-3.5 transition-all ${
                      isOverCap
                        ? 'border-loss/40 bg-loss/5'
                        : 'border-white/10 bg-night-950/70 hover:border-cyan-400/30'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="display text-sm font-bold text-white">
                            {item.symbol}
                          </span>
                          <span className="mono text-[10px] text-ink-muted">
                            {stock?.name || item.symbol}
                          </span>
                          <Badge tone="blue">{stock?.sector || 'Other'}</Badge>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="mono text-xs font-semibold text-white">
                          ${dollarValue.toLocaleString()}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveStock(item.symbol)}
                          title="Remove stock from portfolio"
                          className="rounded-lg p-1 text-ink-muted hover:bg-loss/20 hover:text-loss transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {/* Percentage Slider + Numeric Input */}
                    <div className="mt-3 flex items-center gap-4">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="1"
                        value={item.percentage}
                        onChange={(e) => handleUpdateStockPct(item.symbol, Number(e.target.value))}
                        className="h-1.5 flex-1 cursor-pointer appearance-none rounded-lg bg-night-900 accent-cyan-400"
                      />
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          value={item.percentage}
                          onChange={(e) => handleUpdateStockPct(item.symbol, Number(e.target.value))}
                          className="mono w-16 rounded border border-white/20 bg-void px-2 py-1 text-right text-xs font-bold text-white focus:border-cyan-400 focus:outline-none"
                        />
                        <span className="mono text-xs text-ink-muted">%</span>
                      </div>
                    </div>

                    {isOverCap && (
                      <p className="mt-1 text-[11px] mono text-loss flex items-center gap-1">
                        <AlertCircle className="h-3 w-3" />
                        Exceeds max {maxSingle}% single-stock limit.
                      </p>
                    )}
                  </div>
                )
              })}

              {/* Cash Reserve Slider */}
              <div className="rounded-xl border border-brand/30 bg-brand/5 p-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <DollarSign className="h-4 w-4 text-gain" />
                    <span className="display text-sm font-bold text-white">
                      Liquid Cash Reserve
                    </span>
                    <Badge tone="cyan">Shock Buffer</Badge>
                  </div>
                  <span className="mono text-xs font-bold text-gain">
                    ${((scenario.totalBudget * cashPct) / 100).toLocaleString()}
                  </span>
                </div>

                <div className="mt-3 flex items-center gap-4">
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="1"
                    value={cashPct}
                    onChange={(e) => setCashPct(Math.max(0, Math.min(100, Number(e.target.value))))}
                    className="h-1.5 flex-1 cursor-pointer appearance-none rounded-lg bg-night-900 accent-brand-soft"
                  />
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={cashPct}
                      onChange={(e) => setCashPct(Math.max(0, Math.min(100, Number(e.target.value))))}
                      className="mono w-16 rounded border border-white/20 bg-void px-2 py-1 text-right text-xs font-bold text-white focus:border-brand-soft focus:outline-none"
                    />
                    <span className="mono text-xs text-ink-muted">%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Add Stock Selector */}
            {availableToAdd.length > 0 && (
              <div className="mt-5 flex items-center gap-2 border-t border-white/10 pt-4">
                <select
                  value={selectedStockToAdd}
                  onChange={(e) => setSelectedStockToAdd(e.target.value)}
                  className="flex-1 rounded-lg border border-white/20 bg-void px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                >
                  <option value="">Select stock from universe to add...</option>
                  {availableToAdd.map((s) => (
                    <option key={s.symbol} value={s.symbol}>
                      {s.symbol} — {s.name} ({s.sector})
                    </option>
                  ))}
                </select>
                <Button
                  variant="secondary"
                  size="md"
                  className="text-xs"
                  onClick={handleAddStock}
                  disabled={!selectedStockToAdd}
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Stock
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Live Analytics & Diagnostics (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Allocation Gauge */}
          <div className="holo rounded-xl border border-white/10 p-5 shadow-card">
            <h4 className="display text-sm font-bold uppercase text-white border-b border-white/10 pb-2">
              Allocation Balance Gauge
            </h4>

            <div className="mt-3 flex items-center justify-between text-xs mono">
              <span className="text-ink-muted">Total Allocated:</span>
              <span className={`font-bold ${isTotalValid ? 'text-gain' : 'text-loss'}`}>
                {Math.round(totalSum)}% / 100%
              </span>
            </div>

            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className={`h-full transition-all duration-300 ${
                  isTotalValid
                    ? 'bg-gain'
                    : totalSum > 100
                      ? 'bg-loss'
                      : 'bg-amber-400'
                }`}
                style={{ width: `${Math.min(100, totalSum)}%` }}
              />
            </div>

            {!isTotalValid && (
              <p className="mt-2 text-[11px] mono text-loss">
                {totalSum > 100
                  ? `Over-allocated by ${Math.round(totalSum - 100)}%. Reduce allocations to reach 100%.`
                  : `Under-allocated by ${Math.round(100 - totalSum)}%. Deploy into stocks or cash.`}
              </p>
            )}
          </div>

          {/* Sector Exposure Breakdown */}
          <div className="holo rounded-xl border border-white/10 p-5 shadow-card">
            <h4 className="display text-sm font-bold uppercase text-white border-b border-white/10 pb-2">
              Sector Exposure Analysis
            </h4>

            <div className="mt-4 space-y-3">
              {Object.entries(sectorBreakdown).map(([sec, pct]) => {
                const maxCap = constraints.maxSectorPct?.[sec]
                const isBreached = maxCap !== undefined && pct > maxCap

                return (
                  <div key={sec} className="space-y-1">
                    <div className="flex items-center justify-between text-xs mono">
                      <span className="text-white">{sec}</span>
                      <span className={isBreached ? 'text-loss font-bold' : 'text-cyan-300'}>
                        {Math.round(pct)}%{maxCap ? ` (Cap: ${maxCap}%)` : ''}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className={`h-full transition-all duration-300 ${isBreached ? 'bg-loss' : 'bg-cyan-400'}`}
                        style={{ width: `${Math.min(100, pct)}%` }}
                      />
                    </div>
                  </div>
                )
              })}

              {cashPct > 0 && (
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs mono">
                    <span className="text-gain">Cash Reserve</span>
                    <span className="text-gain font-bold">{cashPct}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full bg-gain transition-all duration-300"
                      style={{ width: `${cashPct}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Diversification & Beta Radar */}
          <div className="holo rounded-xl border border-white/10 p-5 shadow-card">
            <h4 className="display text-sm font-bold uppercase text-white border-b border-white/10 pb-2">
              Risk & Diversification Metrics
            </h4>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-white/5 bg-void/50 p-3 text-center">
                <span className="mono text-[10px] uppercase text-ink-muted">Diversification</span>
                <p className={`display mt-1 text-xl font-bold ${isDivValid ? 'text-gain' : 'text-loss'}`}>
                  {divScore}/100
                </p>
                <span className="mono text-[9px] text-ink-muted">
                  Target: ≥{constraints.minDiversificationScore || 70}
                </span>
              </div>

              <div className="rounded-lg border border-white/5 bg-void/50 p-3 text-center">
                <span className="mono text-[10px] uppercase text-ink-muted">Portfolio Beta</span>
                <p className={`display mt-1 text-xl font-bold ${isBetaValid ? 'text-cyan-300' : 'text-loss'}`}>
                  {weightedBeta}
                </p>
                <span className="mono text-[9px] text-ink-muted">
                  {constraints.targetBetaMax ? `Max: ≤${constraints.targetBetaMax}` : 'Market = 1.0'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Action Bar */}
      <div className="sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/15 bg-void/90 p-4 backdrop-blur-xl shadow-card">
        <Button variant="ghost" size="md" onClick={handleReset} className="text-xs">
          <RotateCcw className="h-3.5 w-3.5" />
          Reset Allocations
        </Button>

        <div className="flex items-center gap-3">
          <Button variant="secondary" size="md" onClick={onCancel} className="text-xs">
            Back to Missions
          </Button>
          <Button
            variant="primary"
            size="md"
            className="text-xs"
            onClick={handleSubmit}
            disabled={!isTotalValid}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Evaluate & Submit Rebalance
          </Button>
        </div>
      </div>
    </div>
  )
}
