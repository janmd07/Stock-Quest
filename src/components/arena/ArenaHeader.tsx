import { ArrowLeft, DollarSign, Pause, Play, RefreshCw, TrendingUp, Wallet } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'

interface ArenaHeaderProps {
  cash: number
  totalEquity: number
  unrealizedPnl: number
  realizedPnl: number
  totalPnlPercent: number
  positionsCount: number
  isPaused: boolean
  tickInterval: number
  isChallengeMode: boolean
  onTogglePause: () => void
  onChangeTickInterval: (interval: number) => void
  onReturnToDashboard: () => void
  onRequestReset: () => void
}

export function ArenaHeader({
  cash,
  totalEquity,
  unrealizedPnl,
  realizedPnl,
  totalPnlPercent,
  positionsCount,
  isPaused,
  tickInterval,
  isChallengeMode,
  onTogglePause,
  onChangeTickInterval,
  onReturnToDashboard,
  onRequestReset,
}: ArenaHeaderProps) {
  const isUp = totalPnlPercent >= 0

  return (
    <div className="space-y-4">
      {/* Top Navigation & Status */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            type="button"
            onClick={onReturnToDashboard}
            className="group inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-muted hover:text-cyan-300 transition-colors mb-1.5"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            <span>Return to Dashboard</span>
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="display text-2xl font-bold uppercase tracking-wide text-white sm:text-3xl">
              Trading <span className="text-gradient">Arena</span>
            </h1>
            <Badge tone="violet">
              {isChallengeMode ? 'Challenge Mode Active' : 'Free Play Sandbox'}
            </Badge>
            <Badge tone="amber">Virtual Balances Only</Badge>
          </div>
        </div>

        {/* Global Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Pause / Resume Button */}
          <button
            type="button"
            onClick={onTogglePause}
            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-all ${
              isPaused
                ? 'border-amber-400/40 bg-amber-400/10 text-amber-300 hover:bg-amber-400/20'
                : 'border-cyan-400/40 bg-cyan-400/10 text-cyan-200 hover:bg-cyan-400/20 shadow-[0_0_12px_rgba(56,189,248,0.25)]'
            }`}
          >
            {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            <span>{isPaused ? 'Resume Ticks' : 'Pause Ticks'}</span>
          </button>

          {/* Speed Selector */}
          <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-night-950 p-1 text-xs">
            <span className="mono text-[10px] text-ink-muted px-1.5">Speed:</span>
            {[1000, 2000, 5000].map((ms) => (
              <button
                key={ms}
                type="button"
                onClick={() => onChangeTickInterval(ms)}
                className={`px-2 py-0.5 rounded mono text-[10px] font-bold ${
                  tickInterval === ms
                    ? 'bg-cyan-400/20 text-cyan-200 border border-cyan-400/40'
                    : 'text-ink-muted hover:text-white'
                }`}
              >
                {ms / 1000}s
              </button>
            ))}
          </div>

          {!isChallengeMode && (
            <button
              type="button"
              onClick={onRequestReset}
              className="flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-ink-2 hover:border-loss/60 hover:text-loss transition-colors"
              title="Reset trading balance to $100,000"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Reset Simulation</span>
            </button>
          )}
        </div>
      </div>

      {/* Main HUD Metrics Panel */}
      <div className="holo relative overflow-hidden rounded-xl border border-white/10 p-4 sm:p-5 shadow-card">
        {/* Sub-label banner */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5 text-[10px] mono text-ink-muted uppercase tracking-wider">
          <span className="flex items-center gap-2">
            <span className={`h-2 w-2 rounded-full ${isPaused ? 'bg-amber-400' : 'bg-gain animate-pulse-dot'}`} />
            SIMULATION TRADING ARENA // REAL-TIME DETERMINISTIC ENGINE
          </span>
          <span className="text-cyan-300">
            {positionsCount} Open Position{positionsCount === 1 ? '' : 's'}
          </span>
        </div>

        {/* 4 Primary Metric Cards */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {/* Total Equity */}
          <div className="rounded-lg border border-white/5 bg-void/50 p-3">
            <div className="flex items-center gap-1.5 text-ink-muted text-[10px] mono uppercase tracking-wider">
              <TrendingUp className="h-3 w-3 text-cyan-300" />
              <span>Total Equity</span>
            </div>
            <p className="display num mt-1 text-lg font-bold text-white sm:text-2xl">
              ${totalEquity.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </p>
            <span
              className={`mono text-[10px] font-semibold ${
                isUp ? 'text-gain' : 'text-loss'
              }`}
            >
              {isUp ? '+' : ''}
              {totalPnlPercent.toFixed(2)}% Overall Return
            </span>
          </div>

          {/* Virtual Cash */}
          <div className="rounded-lg border border-white/5 bg-void/50 p-3">
            <div className="flex items-center gap-1.5 text-ink-muted text-[10px] mono uppercase tracking-wider">
              <Wallet className="h-3 w-3 text-gain" />
              <span>Available Cash</span>
            </div>
            <p className="display num mt-1 text-lg font-bold text-white sm:text-2xl">
              ${cash.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </p>
            <span className="mono text-[10px] text-ink-muted">
              Liquid simulated capital
            </span>
          </div>

          {/* Unrealized P/L */}
          <div className="rounded-lg border border-white/5 bg-void/50 p-3">
            <div className="flex items-center gap-1.5 text-ink-muted text-[10px] mono uppercase tracking-wider">
              <DollarSign className="h-3 w-3 text-brand-soft" />
              <span>Unrealized P/L</span>
            </div>
            <p
              className={`display num mt-1 text-lg font-bold sm:text-2xl ${
                unrealizedPnl >= 0 ? 'text-gain' : 'text-loss'
              }`}
            >
              {unrealizedPnl >= 0 ? '+' : ''}$
              {unrealizedPnl.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </p>
            <span className="mono text-[10px] text-ink-muted">
              Live floating gain/loss
            </span>
          </div>

          {/* Realized P/L */}
          <div className="rounded-lg border border-white/5 bg-void/50 p-3">
            <div className="flex items-center gap-1.5 text-ink-muted text-[10px] mono uppercase tracking-wider">
              <DollarSign className="h-3 w-3 text-violet-300" />
              <span>Realized P/L</span>
            </div>
            <p
              className={`display num mt-1 text-lg font-bold sm:text-2xl ${
                realizedPnl >= 0 ? 'text-gain' : 'text-loss'
              }`}
            >
              {realizedPnl >= 0 ? '+' : ''}$
              {realizedPnl.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </p>
            <span className="mono text-[10px] text-ink-muted">
              Locked closed trades P/L
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
