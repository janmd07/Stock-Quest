import { useMemo } from 'react'
import { Crown, Trophy } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import type { TradeRecord } from '@/lib/arena/types'

interface ArenaLeaderboardProps {
  startingBalance: number
  totalEquity: number
  trades: TradeRecord[]
}

interface MockCompetitor {
  rank: number
  name: string
  returnPct: number
  tradesCount: number
  tier: string
}

const SAMPLE_COMPETITORS: MockCompetitor[] = [
  { rank: 1, name: 'AlgoRider_99', returnPct: 14.8, tradesCount: 18, tier: 'Grandmaster' },
  { rank: 2, name: 'CyberBull_42', returnPct: 11.2, tradesCount: 12, tier: 'Master' },
  { rank: 3, name: 'DeltaHedge_X', returnPct: 8.6, tradesCount: 15, tier: 'Diamond' },
  { rank: 4, name: 'QuantumScalper', returnPct: 6.4, tradesCount: 9, tier: 'Platinum' },
  { rank: 5, name: 'VoltStrategist', returnPct: 4.9, tradesCount: 11, tier: 'Gold' },
]

export function ArenaLeaderboard({
  startingBalance,
  totalEquity,
  trades,
}: ArenaLeaderboardProps) {
  const stats = useMemo(() => {
    const closedTrades = trades.filter((t) => t.type === 'SELL' && t.realizedPnl !== undefined)
    const totalClosed = closedTrades.length

    let winningTrades = 0
    let bestTrade = 0
    let worstTrade = 0

    closedTrades.forEach((t) => {
      const pnl = t.realizedPnl || 0
      if (pnl > 0) winningTrades += 1
      if (pnl > bestTrade) bestTrade = pnl
      if (pnl < worstTrade) worstTrade = pnl
    })

    const winRate = totalClosed > 0 ? Math.round((winningTrades / totalClosed) * 100) : 0
    const netPnl = Math.round((totalEquity - startingBalance) * 100) / 100
    const returnPct = startingBalance > 0 ? Math.round((netPnl / startingBalance) * 10000) / 100 : 0

    return {
      totalClosed,
      winRate,
      bestTrade,
      worstTrade,
      netPnl,
      returnPct,
    }
  }, [trades, totalEquity, startingBalance])

  return (
    <div className="holo rounded-xl border border-white/10 p-4 sm:p-5 shadow-card space-y-5">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <Trophy className="h-4 w-4 text-amber-300" />
          <h3 className="display text-base font-bold uppercase tracking-wider text-white">
            Performance Metrics & Leaderboard
          </h3>
        </div>
        <Badge tone="amber">Simulated Community</Badge>
      </div>

      {/* Grid of 4 Key Trader Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {/* Win Rate */}
        <div className="rounded-lg border border-white/5 bg-void/50 p-3">
          <span className="mono text-[9px] uppercase tracking-wider text-ink-muted block">
            Win Rate (Closed)
          </span>
          <p className="display text-xl font-bold text-white mt-1">
            {stats.winRate}%
          </p>
          <span className="mono text-[10px] text-ink-muted">
            {stats.totalClosed} closed trades
          </span>
        </div>

        {/* Best Trade */}
        <div className="rounded-lg border border-white/5 bg-void/50 p-3">
          <span className="mono text-[9px] uppercase tracking-wider text-ink-muted block">
            Best Trade
          </span>
          <p className="display text-xl font-bold text-gain mt-1">
            +${stats.bestTrade.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </p>
          <span className="mono text-[10px] text-gain">Peak realization</span>
        </div>

        {/* Worst Trade */}
        <div className="rounded-lg border border-white/5 bg-void/50 p-3">
          <span className="mono text-[9px] uppercase tracking-wider text-ink-muted block">
            Worst Trade
          </span>
          <p className="display text-xl font-bold text-loss mt-1">
            ${stats.worstTrade.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </p>
          <span className="mono text-[10px] text-loss">Max single drawdown</span>
        </div>

        {/* Net Return */}
        <div className="rounded-lg border border-white/5 bg-void/50 p-3">
          <span className="mono text-[9px] uppercase tracking-wider text-ink-muted block">
            Net Return
          </span>
          <p
            className={`display text-xl font-bold mt-1 ${
              stats.netPnl >= 0 ? 'text-gain' : 'text-loss'
            }`}
          >
            {stats.netPnl >= 0 ? '+' : ''}${stats.netPnl.toLocaleString('en-US', { minimumFractionDigits: 2 })}
          </p>
          <span className="mono text-[10px] text-cyan-300">
            {stats.returnPct >= 0 ? '+' : ''}{stats.returnPct.toFixed(2)}% on equity
          </span>
        </div>
      </div>

      {/* Leaderboard Benchmark Table */}
      <div>
        <div className="flex items-center justify-between text-xs text-ink-muted mb-2 mono">
          <span>Weekly Simulated Sprint Benchmarks</span>
          <span className="text-[10px] text-cyan-300">Mock Competitors // Illustration Only</span>
        </div>

        <div className="overflow-x-auto rounded-lg border border-white/10 bg-night-950/60 p-2">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 mono text-[9px] uppercase tracking-wider text-ink-muted">
                <th className="py-2 pl-2">Rank</th>
                <th className="py-2">Strategist</th>
                <th className="py-2">Tier</th>
                <th className="py-2 text-right">Trades</th>
                <th className="py-2 text-right pr-2">Sim Return</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {SAMPLE_COMPETITORS.map((c) => (
                <tr key={c.rank} className="hover:bg-white/[0.02]">
                  <td className="py-2 pl-2 mono font-bold text-cyan-300">
                    {c.rank === 1 ? (
                      <span className="flex items-center gap-1 text-amber-300">
                        <Crown className="h-3 w-3" /> #1
                      </span>
                    ) : (
                      `#${c.rank}`
                    )}
                  </td>
                  <td className="py-2 font-medium text-white">{c.name}</td>
                  <td className="py-2">
                    <span className="mono text-[9px] px-1.5 py-0.5 rounded bg-white/5 text-ink-2">
                      {c.tier}
                    </span>
                  </td>
                  <td className="py-2 text-right mono text-ink-muted">{c.tradesCount}</td>
                  <td className="py-2 text-right pr-2 mono font-bold text-gain">
                    +{c.returnPct.toFixed(1)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
