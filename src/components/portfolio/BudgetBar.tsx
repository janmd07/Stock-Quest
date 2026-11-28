import { AlertTriangle, CheckCircle2, DollarSign, Layers, PieChart, Wallet } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { VIRTUAL_BUDGET } from '@/lib/portfolioMath'

interface BudgetBarProps {
  investedDollars: number
  investedPercentage: number
  remainingCashDollars: number
  remainingCashPercentage: number
  stockCount: number
  isValid: boolean
}

export function BudgetBar({
  investedDollars,
  investedPercentage,
  remainingCashDollars,
  remainingCashPercentage,
  stockCount,
  isValid,
}: BudgetBarProps) {
  const isOverBudget = investedPercentage > 100

  return (
    <div className="holo relative overflow-hidden rounded-xl border border-white/10 p-4 sm:p-5 shadow-card">
      {/* Top Banner: Prominent Simulation Disclaimer */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse-dot" />
          <span className="mono text-[11px] font-bold uppercase tracking-[0.2em] text-cyan-200">
            SIMULATION MODE — VIRTUAL FUNDS ONLY
          </span>
        </div>
        <div className="flex items-center gap-2">
          {isValid ? (
            <span className="mono flex items-center gap-1 text-[11px] font-semibold text-gain">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Allocation Valid
            </span>
          ) : (
            <span className="mono flex items-center gap-1 text-[11px] font-semibold text-loss">
              <AlertTriangle className="h-3.5 w-3.5" />
              Adjust Allocation
            </span>
          )}
          <Badge tone="amber">Mock Portfolio</Badge>
        </div>
      </div>

      {/* Grid of Key Virtual Metrics */}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {/* 1. Starting Virtual Budget */}
        <div className="rounded-lg border border-white/5 bg-void/50 p-3">
          <div className="flex items-center gap-1.5 text-ink-muted text-[10px] mono uppercase tracking-wider">
            <DollarSign className="h-3 w-3 text-brand-soft" />
            <span>Virtual Budget</span>
          </div>
          <p className="display num mt-1 text-lg font-bold text-white sm:text-xl">
            ${VIRTUAL_BUDGET.toLocaleString()}
          </p>
          <span className="mono text-[9px] text-ink-muted">Fixed starting balance</span>
        </div>

        {/* 2. Allocated Amount */}
        <div className="rounded-lg border border-white/5 bg-void/50 p-3">
          <div className="flex items-center gap-1.5 text-ink-muted text-[10px] mono uppercase tracking-wider">
            <PieChart className="h-3 w-3 text-cyan-300" />
            <span>Allocated Amount</span>
          </div>
          <p
            className={`display num mt-1 text-lg font-bold sm:text-xl ${
              isOverBudget ? 'text-loss' : 'text-cyan-200'
            }`}
          >
            ${investedDollars.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
          </p>
          <span className="mono text-[9px] font-semibold text-cyan-300">
            {investedPercentage.toFixed(1)}% Allocated
          </span>
        </div>

        {/* 3. Remaining Cash */}
        <div className="rounded-lg border border-white/5 bg-void/50 p-3">
          <div className="flex items-center gap-1.5 text-ink-muted text-[10px] mono uppercase tracking-wider">
            <Wallet className="h-3 w-3 text-gain" />
            <span>Remaining Cash</span>
          </div>
          <p
            className={`display num mt-1 text-lg font-bold sm:text-xl ${
              remainingCashDollars < 0 ? 'text-loss' : 'text-white'
            }`}
          >
            ${Math.max(0, remainingCashDollars).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
          </p>
          <span className="mono text-[9px] text-gain">
            {remainingCashPercentage.toFixed(1)}% Cash Reserve
          </span>
        </div>

        {/* 4. Selected Stocks */}
        <div className="rounded-lg border border-white/5 bg-void/50 p-3">
          <div className="flex items-center gap-1.5 text-ink-muted text-[10px] mono uppercase tracking-wider">
            <Layers className="h-3 w-3 text-violet-400" />
            <span>Selected Stocks</span>
          </div>
          <p className="display num mt-1 text-lg font-bold text-white sm:text-xl">
            {stockCount}{' '}
            <span className="text-xs font-normal text-ink-muted">Asset{stockCount === 1 ? '' : 's'}</span>
          </p>
          <span className="mono text-[9px] text-violet-300">
            {stockCount >= 5 ? 'Target spread achieved' : 'Min 5 suggested'}
          </span>
        </div>
      </div>

      {/* Progress Bar: Invested vs Cash */}
      <div className="mt-4">
        <div className="flex items-center justify-between text-[10px] mono text-ink-muted mb-1.5">
          <span>Allocation Meter</span>
          <span>
            {investedPercentage.toFixed(1)}% Invested // {remainingCashPercentage.toFixed(1)}% Cash
          </span>
        </div>
        <div className="relative h-2 w-full overflow-hidden rounded-full bg-night-950 border border-white/10">
          <div
            className={`h-full transition-all duration-300 ${
              isOverBudget
                ? 'bg-loss shadow-[0_0_12px_rgba(251,113,133,0.8)]'
                : 'bg-gradient-to-r from-brand-soft via-cyan-400 to-ice shadow-[0_0_10px_rgba(56,189,248,0.7)]'
            }`}
            style={{ width: `${Math.min(100, investedPercentage)}%` }}
          />
        </div>
      </div>
    </div>
  )
}
