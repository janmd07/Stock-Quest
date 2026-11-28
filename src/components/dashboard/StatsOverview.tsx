import { ArrowUpRight, CheckCircle2, Flame, HelpCircle, PieChart, TrendingUp, Wallet } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { DEMO_STATS } from '@/data/dashboard'
import { PerformanceMiniChart } from './PerformanceMiniChart'

export function StatsOverview() {
  const stats = DEMO_STATS

  return (
    <div className="space-y-4">
      {/* Disclaimer header banner */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-400/20 bg-amber-400/5 px-3.5 py-2 text-xs text-amber-200">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-4 w-4 shrink-0 text-amber-300" />
          <span>
            <strong>Simulated Strategy Sandbox:</strong> All values, returns, and allocations are mock demo data for strategic gaming practice. No real money or live trading.
          </span>
        </div>
        <Badge tone="amber">Simulated Environment</Badge>
      </div>

      {/* Grid of statistic panels */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* 1. Virtual Balance */}
        <div className="holo relative overflow-hidden rounded-xl border border-white/10 p-5 transition-all hover:border-cyan-300/30 shadow-card">
          <div className="flex items-center justify-between">
            <span className="mono text-[11px] uppercase tracking-wider text-ink-muted">
              Virtual Balance
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-400/10 text-cyan-300">
              <Wallet className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="display num text-3xl font-bold text-white">
              ${stats.virtualBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </p>
            <div className="mt-2 flex items-center gap-2">
              <span className="mono num inline-flex items-center gap-0.5 text-xs font-semibold text-gain">
                <ArrowUpRight className="h-3.5 w-3.5" />
                +{stats.virtualBalanceChange}%
              </span>
              <span className="mono text-[10px] text-ink-muted">simulated 30d</span>
            </div>
          </div>
          <div className="mt-3 border-t border-white/5 pt-2 text-[10px] mono text-cyan-200/80">
            Available for simulated allocations
          </div>
        </div>

        {/* 2. Total Portfolio Value */}
        <div className="holo relative overflow-hidden rounded-xl border border-white/10 p-5 transition-all hover:border-brand-soft/30 shadow-card">
          <div className="flex items-center justify-between">
            <span className="mono text-[11px] uppercase tracking-wider text-ink-muted">
              Total Portfolio Value
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand/10 text-brand-soft">
              <PieChart className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="display num text-3xl font-bold text-white">
              ${stats.totalPortfolioValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </p>
            <div className="mt-2 flex items-center gap-2">
              <span className="mono num inline-flex items-center gap-0.5 text-xs font-semibold text-gain">
                <ArrowUpRight className="h-3.5 w-3.5" />
                +{stats.portfolioValueChange}%
              </span>
              <span className="mono text-[10px] text-ink-muted">mock valuation</span>
            </div>
          </div>
          <div className="mt-3 border-t border-white/5 pt-2 text-[10px] mono text-brand-soft/80">
            5 Active Sector Positions
          </div>
        </div>

        {/* 3. Completed Challenges */}
        <div className="holo relative overflow-hidden rounded-xl border border-white/10 p-5 transition-all hover:border-violet-quest/30 shadow-card">
          <div className="flex items-center justify-between">
            <span className="mono text-[11px] uppercase tracking-wider text-ink-muted">
              Completed Challenges
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/10 text-violet-300">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="display num text-3xl font-bold text-white">
              {stats.completedChallenges}{' '}
              <span className="text-lg font-normal text-ink-muted">/ {stats.totalChallenges}</span>
            </p>
            <div className="mt-2 flex items-center gap-2">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-night-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-quest to-brand-soft"
                  style={{ width: `${(stats.completedChallenges / stats.totalChallenges) * 100}%` }}
                />
              </div>
              <span className="mono text-xs font-semibold text-violet-300">75%</span>
            </div>
          </div>
          <div className="mt-3 border-t border-white/5 pt-2 text-[10px] mono text-violet-300/80">
            6 Simulation missions remaining
          </div>
        </div>

        {/* 4. Current Win Streak */}
        <div className="holo relative overflow-hidden rounded-xl border border-white/10 p-5 transition-all hover:border-gain/30 shadow-card">
          <div className="flex items-center justify-between">
            <span className="mono text-[11px] uppercase tracking-wider text-ink-muted">
              Current Win Streak
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gain/10 text-gain">
              <Flame className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="display num text-3xl font-bold text-gain">
              {stats.winStreak}{' '}
              <span className="text-lg font-normal text-white">Rounds</span>
            </p>
            <div className="mt-2 flex items-center gap-2">
              <Badge tone="cyan" className="py-0.5 px-2">
                +15% XP Boost Active
              </Badge>
            </div>
          </div>
          <div className="mt-3 border-t border-white/5 pt-2 text-[10px] mono text-gain/80">
            Arena simulated victory run
          </div>
        </div>
      </div>

      {/* Featured Performance & Chart Panel */}
      <div className="holo relative overflow-hidden rounded-xl border border-white/10 p-5 sm:p-6 shadow-card">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-cyan-300" />
              <h2 className="display text-lg font-bold uppercase tracking-wider text-white">
                Simulated Performance Overview
              </h2>
              <Badge tone="blue">Alpha Model</Badge>
            </div>
            <p className="mt-1 text-xs text-ink-2">
              Benchmark comparison against mock index across selected training duration.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="mono text-[10px] uppercase tracking-wider text-ink-muted">Simulated Alpha</p>
              <p className="mono num text-lg font-bold text-gain">{stats.simulatedAlpha}</p>
            </div>
            <div className="h-8 w-px bg-white/10" />
            <div className="text-right">
              <p className="mono text-[10px] uppercase tracking-wider text-ink-muted">Total Gain</p>
              <p className="mono num text-lg font-bold text-white">+{stats.simulatedPerformance}%</p>
            </div>
          </div>
        </div>

        <div className="mt-6">
          <PerformanceMiniChart />
        </div>
      </div>
    </div>
  )
}
