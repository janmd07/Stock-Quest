import { useMemo, useState } from 'react'
import { CheckCircle2, Gift, Lock, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import {
  calculateTotalPlayerXP,
  claimReward,
  getLiveMilestones,
  type RewardMilestone,
} from '@/lib/rewards/rewardEngine'

interface RewardsCenterProps {
  onReturnToDashboard: () => void
  onAwardXP?: (amount: number) => void
}

export function RewardsCenter({ onReturnToDashboard, onAwardXP }: RewardsCenterProps) {
  const [milestones, setMilestones] = useState<RewardMilestone[]>(getLiveMilestones)
  const [activeCategory, setActiveCategory] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | 'claimable' | 'claimed' | 'locked'>('all')

  const xpStats = calculateTotalPlayerXP()

  const filteredMilestones = useMemo(() => {
    return milestones.filter((m) => {
      if (activeCategory !== 'all' && m.category !== activeCategory) return false
      if (statusFilter === 'claimable' && (!m.unlocked || m.claimed)) return false
      if (statusFilter === 'claimed' && !m.claimed) return false
      if (statusFilter === 'locked' && m.unlocked) return false
      return true
    })
  }, [milestones, activeCategory, statusFilter])

  const claimableCount = useMemo(() => {
    return milestones.filter((m) => m.unlocked && !m.claimed).length
  }, [milestones])

  const handleClaim = (milestone: RewardMilestone) => {
    const success = claimReward(milestone.id)
    if (success) {
      if (onAwardXP) {
        onAwardXP(milestone.xpReward)
      }
      setMilestones(getLiveMilestones())
      toast.success(`Reward Claimed: ${milestone.title}!`, {
        description: `+${milestone.xpReward} XP credited to your DemoStrategist profile.`,
      })
    } else {
      toast.error('Claim Failed', {
        description: 'Reward already claimed or ineligible.',
      })
    }
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* 1. Rewards Hero Banner */}
      <div className="holo relative overflow-hidden rounded-2xl border border-violet-400/20 bg-gradient-to-r from-void via-night-950/80 to-void p-5 sm:p-6 shadow-[0_0_40px_rgba(139,92,246,0.12)]">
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
              <Gift className="h-4 w-4 text-violet-300" />
              <span className="display text-sm font-bold uppercase tracking-wider text-white">
                Rewards & Progression Center
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Badge tone="violet">Progression Tiers</Badge>
            <Badge tone="cyan">Anti-Abuse Single Claim</Badge>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <h1 className="display text-2xl font-bold uppercase text-white sm:text-3xl">
              Honors & Milestone Rewards
            </h1>
            <p className="mt-1 text-xs text-ink-2 max-w-2xl leading-relaxed sm:text-sm">
              Level up DemoStrategist across all four operational disciplines. Complete simulation
              milestones, claim verified XP rewards, and preserve lifetime achievements.
            </p>
          </div>

          {/* Quick HUD Metrics */}
          <div className="lg:col-span-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-white/10 bg-night-950/80 p-3.5">
              <span className="mono text-[10px] uppercase text-ink-muted">Total Level</span>
              <p className="display mt-1 text-2xl font-bold text-violet-300">
                Lvl {xpStats.level}
              </p>
              <span className="mono text-[10px] text-ink-muted">Strategist</span>
            </div>

            <div className="rounded-xl border border-white/10 bg-night-950/80 p-3.5">
              <span className="mono text-[10px] uppercase text-ink-muted">Total XP</span>
              <p className="display mt-1 text-2xl font-bold text-gain">
                {xpStats.totalXP.toLocaleString()}
              </p>
              <span className="mono text-[10px] text-gain">Aggregated</span>
            </div>

            <div className="rounded-xl border border-white/10 bg-night-950/80 p-3.5 col-span-2 sm:col-span-1">
              <span className="mono text-[10px] uppercase text-ink-muted">Claimable</span>
              <p className="display mt-1 text-2xl font-bold text-amber-300">
                {claimableCount}
              </p>
              <span className="mono text-[10px] text-amber-300">Milestones</span>
            </div>
          </div>
        </div>

        {/* Level Progression Bar */}
        <div className="mt-6 rounded-xl border border-white/10 bg-night-950/60 p-4">
          <div className="flex items-center justify-between text-xs mono">
            <span className="text-white font-bold">Level {xpStats.level} Progress</span>
            <span className="text-cyan-300 font-bold">{xpStats.progressPct}% to Level {xpStats.level + 1}</span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full bg-gradient-to-r from-violet-500 via-brand-soft to-cyan-300 transition-all duration-500"
              style={{ width: `${xpStats.progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* 2. Category & Status Filter Tabs */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between border-b border-white/10 pb-4">
        {/* Categories */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: 'All Rewards' },
              { id: 'beginner', label: 'Beginner' },
              { id: 'trading', label: 'Trading' },
              { id: 'strategy', label: 'Strategy' },
              { id: 'community', label: 'Community' },
              { id: 'streak', label: 'Win Streaks' },
            ] as const
          ).map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-all ${
                activeCategory === cat.id
                  ? 'border border-violet-400/40 bg-violet-400/20 text-violet-200 shadow-[0_0_15px_rgba(139,92,246,0.2)]'
                  : 'border border-transparent bg-white/5 text-ink-muted hover:bg-white/10 hover:text-white'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-1.5 text-xs">
          {(['all', 'claimable', 'claimed', 'locked'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded px-2.5 py-1 mono uppercase text-[11px] transition-colors ${
                statusFilter === st
                  ? 'bg-white/20 text-white font-bold'
                  : 'bg-white/5 text-ink-muted hover:bg-white/10 hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Milestone Rewards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredMilestones.map((m) => {
          const isClaimable = m.unlocked && !m.claimed
          const isClaimed = m.claimed

          return (
            <div
              key={m.id}
              className={`flex flex-col justify-between rounded-xl border p-5 transition-all ${
                isClaimable
                  ? 'border-gain/50 bg-gradient-to-b from-gain/10 via-night-950/80 to-night-950/90 shadow-[0_0_25px_rgba(34,197,94,0.15)] ring-1 ring-gain/40'
                  : isClaimed
                    ? 'border-white/10 bg-night-950/40 opacity-75'
                    : 'border-white/10 bg-night-950/70'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <Badge tone={m.category === 'trading' ? 'violet' : m.category === 'strategy' ? 'cyan' : 'amber'}>
                    {m.category}
                  </Badge>

                  <span className="mono text-xs font-bold text-gain">
                    +{m.xpReward} XP
                  </span>
                </div>

                <h3 className="display mt-3 text-base font-bold uppercase text-white">
                  {m.title}
                </h3>
                <p className="mt-1.5 text-xs text-ink-2 leading-relaxed">
                  {m.description}
                </p>

                {/* Progress bar */}
                <div className="mt-4">
                  <div className="flex items-center justify-between text-[11px] mono text-ink-muted">
                    <span>{m.metricLabel}</span>
                    <span>{m.progress}%</span>
                  </div>
                  <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className={`h-full transition-all duration-300 ${isClaimed ? 'bg-ink-muted' : isClaimable ? 'bg-gain' : 'bg-cyan-400'}`}
                      style={{ width: `${m.progress}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Action */}
              <div className="mt-5 border-t border-white/5 pt-3">
                {isClaimable ? (
                  <Button
                    variant="primary"
                    size="md"
                    className="w-full text-xs justify-center"
                    onClick={() => handleClaim(m)}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Claim +{m.xpReward} XP
                  </Button>
                ) : isClaimed ? (
                  <div className="flex items-center justify-center gap-1.5 text-xs mono text-gain font-semibold py-2">
                    <CheckCircle2 className="h-4 w-4" />
                    Claimed & Credited
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-1.5 text-xs mono text-ink-muted py-2">
                    <Lock className="h-3.5 w-3.5" />
                    Requirement In Progress
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
