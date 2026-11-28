import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, Crown, Minus, Trophy } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { computeLeaderboard } from '@/lib/community/leaderboardEngine'
import type { LeaderboardCategory, LeaderboardTimeframe } from '@/lib/community/types'

interface LeaderboardViewProps {
  onReturnToDashboard: () => void
}

export function LeaderboardView({ onReturnToDashboard }: LeaderboardViewProps) {
  const [category, setCategory] = useState<LeaderboardCategory>('overall_xp')
  const [timeframe, setTimeframe] = useState<LeaderboardTimeframe>('global')

  const entries = useMemo(() => {
    return computeLeaderboard(category, timeframe)
  }, [category, timeframe])

  const top3 = entries.slice(0, 3)

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* 1. Leaderboard Header */}
      <div className="holo relative overflow-hidden rounded-2xl border border-amber-400/20 bg-gradient-to-r from-void via-night-950/80 to-void p-5 sm:p-6 shadow-[0_0_40px_rgba(245,158,11,0.12)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onReturnToDashboard}
              className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-ink-muted hover:bg-white/10 hover:text-white transition-colors"
            >
              <span>Dashboard</span>
            </button>
            <span className="mono text-xs text-white/30">/</span>
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-amber-300" />
              <span className="display text-sm font-bold uppercase tracking-wider text-white">
                Global Leaderboard
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge tone="amber">Deterministic Ranks</Badge>
            <Badge tone="cyan">Local & Simulated Benchmarks</Badge>
          </div>
        </div>

        <div className="mt-5">
          <h1 className="display text-2xl font-bold uppercase text-white sm:text-3xl">
            Simulated Global Ranking
          </h1>
          <p className="mt-1 text-xs text-ink-2 max-w-2xl leading-relaxed sm:text-sm">
            Compare your capital preservation, execution alpha, and strategy mastery against
            calibrated benchmark models and community contenders.
          </p>
        </div>
      </div>

      {/* 2. Category & Timeframe Selectors */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between border-b border-white/10 pb-4">
        {/* Categories */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'overall_xp', label: 'Overall XP' },
              { id: 'trading_pnl', label: 'Trading Performance' },
              { id: 'strategy_score', label: 'Strategy Mastery' },
              { id: 'portfolio_score', label: 'Portfolio Diversification' },
              { id: 'challenge_wins', label: 'Community Wins' },
            ] as const
          ).map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-all ${
                category === cat.id
                  ? 'border border-amber-400/40 bg-amber-400/20 text-amber-200 shadow-[0_0_15px_rgba(245,158,11,0.2)]'
                  : 'border border-transparent bg-white/5 text-ink-muted hover:bg-white/10 hover:text-white'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Timeframe */}
        <div className="flex items-center gap-1.5 text-xs">
          {(['global', 'monthly', 'weekly'] as const).map((tf) => (
            <button
              key={tf}
              type="button"
              onClick={() => setTimeframe(tf)}
              className={`rounded px-3 py-1 mono uppercase text-[11px] transition-colors ${
                timeframe === tf
                  ? 'bg-white/20 text-white font-bold'
                  : 'bg-white/5 text-ink-muted hover:bg-white/10 hover:text-white'
              }`}
            >
              {tf === 'global' ? 'All-Time' : tf}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Top 3 Podium (Holographic Cards) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {top3.map((entry) => {
          const isGold = entry.rank === 1
          const isSilver = entry.rank === 2

          return (
            <div
              key={entry.rank}
              className={`relative flex flex-col justify-between rounded-xl border p-5 text-center transition-all ${
                entry.isUser
                  ? 'border-cyan-400 bg-cyan-400/10 shadow-[0_0_30px_rgba(56,189,248,0.2)] ring-1 ring-cyan-400'
                  : isGold
                    ? 'border-amber-400/40 bg-amber-400/5 shadow-[0_0_25px_rgba(245,158,11,0.15)]'
                    : isSilver
                      ? 'border-white/25 bg-white/5'
                      : 'border-violet-400/30 bg-violet-400/5'
              }`}
            >
              <div>
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-night-950/80">
                  <Crown
                    className={`h-5 w-5 ${
                      isGold ? 'text-amber-300' : isSilver ? 'text-white' : 'text-violet-300'
                    }`}
                  />
                </div>

                <div className="mt-3">
                  <Badge tone={isGold ? 'amber' : isSilver ? 'cyan' : 'violet'}>
                    Rank #{entry.rank}
                  </Badge>
                </div>

                <h3 className="display mt-2 text-base font-bold uppercase text-white truncate">
                  {entry.name}
                </h3>
                <p className="mono text-[10px] text-ink-muted">Level {entry.level} Strategist</p>

                <div className="mt-4 rounded-lg border border-white/5 bg-void/50 p-2.5">
                  <span className="mono text-[10px] text-ink-muted uppercase">
                    {entry.primaryMetricLabel}
                  </span>
                  <p className="display mt-0.5 text-lg font-bold text-gain">
                    {entry.primaryMetricValue}
                  </p>
                </div>
              </div>

              <div className="mt-4 border-t border-white/5 pt-2 flex items-center justify-center gap-1 mono text-[11px] text-ink-muted">
                <span>{entry.xp.toLocaleString()} XP Earned</span>
              </div>
            </div>
          )
        })}
      </div>

      {/* 4. Full Leaderboard Table */}
      <div className="overflow-x-auto rounded-xl border border-white/10 bg-night-950/70 p-4 shadow-card">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-white/10 text-ink-muted mono text-[10px] uppercase">
              <th className="pb-3 w-16">Rank</th>
              <th className="pb-3">Contender Identity</th>
              <th className="pb-3">Level</th>
              <th className="pb-3 text-right">Total XP</th>
              <th className="pb-3 text-right">Metric</th>
              <th className="pb-3 text-right">Trend</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5 mono">
            {entries.map((entry) => (
              <tr
                key={entry.rank}
                className={`transition-colors ${
                  entry.isUser
                    ? 'bg-cyan-400/10 font-bold hover:bg-cyan-400/15'
                    : 'hover:bg-white/[0.02]'
                }`}
              >
                <td className="py-3 font-bold text-white">
                  #{entry.rank}
                </td>
                <td className="py-3">
                  <div className="flex items-center gap-2">
                    <span className={entry.isUser ? 'text-cyan-300 font-bold' : 'text-white'}>
                      {entry.name}
                    </span>
                    {entry.isUser && <Badge tone="cyan">You</Badge>}
                  </div>
                </td>
                <td className="py-3 text-ink-2">
                  Lvl {entry.level}
                </td>
                <td className="py-3 text-right text-white">
                  {entry.xp.toLocaleString()} XP
                </td>
                <td className="py-3 text-right font-bold text-gain">
                  {entry.primaryMetricValue}
                </td>
                <td className="py-3 text-right">
                  {entry.movement === 'up' ? (
                    <span className="flex items-center justify-end gap-1 text-gain">
                      <ArrowUp className="h-3 w-3" />
                      Up
                    </span>
                  ) : entry.movement === 'down' ? (
                    <span className="flex items-center justify-end gap-1 text-loss">
                      <ArrowDown className="h-3 w-3" />
                      Down
                    </span>
                  ) : (
                    <span className="flex items-center justify-end gap-1 text-ink-muted">
                      <Minus className="h-3 w-3" />
                      Same
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
