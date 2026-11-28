import { ArrowLeft, Award, CheckCircle, Flame, FlaskConical, Sparkles, Trophy } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'

interface LabHeaderProps {
  completedCount: number
  totalMissions: number
  overallScore: number
  totalAvailableXP: number
  unlockedAchievementsCount: number
  onOpenAchievements: () => void
  onReturnToDashboard: () => void
}

export function LabHeader({
  completedCount,
  totalMissions,
  overallScore,
  totalAvailableXP,
  unlockedAchievementsCount,
  onOpenAchievements,
  onReturnToDashboard,
}: LabHeaderProps) {
  // Strategy rank title
  const strategyTier =
    completedCount >= 10
      ? 'Chief Strategist'
      : completedCount >= 6
        ? 'Senior Strategist'
        : completedCount >= 3
          ? 'Tactical Analyst'
          : completedCount >= 1
            ? 'Junior Strategist'
            : 'Candidate'

  return (
    <div className="holo relative overflow-hidden rounded-2xl border border-cyan-400/20 bg-gradient-to-r from-void via-night-950/80 to-void p-5 sm:p-6 shadow-[0_0_40px_rgba(34,211,238,0.12)]">
      {/* Background glow and subtle ambient pattern */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 -bottom-20 h-64 w-64 rounded-full bg-violet-500/10 blur-3xl"
      />

      {/* Top row: Navigation & Live Simulation badge */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onReturnToDashboard}
            className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-ink-muted hover:bg-white/10 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Dashboard</span>
          </button>
          <span className="mono text-xs text-white/30">/</span>
          <div className="flex items-center gap-2">
            <FlaskConical className="h-4 w-4 text-cyan-300" />
            <span className="display text-sm font-bold uppercase tracking-wider text-white">
              Strategy Lab
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Badge tone="cyan">Interactive Command Center</Badge>
          <Badge tone="blue">Educational Simulation Only</Badge>
        </div>
      </div>

      {/* Main Banner Info */}
      <div className="relative z-10 mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
        {/* Left title description (7 cols) */}
        <div className="lg:col-span-7">
          <div className="flex items-center gap-2">
            <span className="mono text-[11px] font-semibold uppercase tracking-widest text-cyan-300">
              Simulation Module // Tactical Playbooks
            </span>
          </div>
          <h1 className="display mt-2 text-2xl font-bold uppercase text-white sm:text-3xl">
            Strategy Lab Command Center
          </h1>
          <p className="mt-2 text-xs text-ink-2 leading-relaxed sm:text-sm">
            Master the art of portfolio construction, forensics, and crisis resilience. Solve
            real-world allocation dilemmas, detect hidden systemic vulnerabilities, and stress-test
            market shocks under controlled simulation constraints.
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button
              variant="secondary"
              size="md"
              className="text-xs"
              onClick={onOpenAchievements}
            >
              <Trophy className="h-3.5 w-3.5 text-amber-300" />
              <span>Strategy Achievements ({unlockedAchievementsCount}/5)</span>
            </Button>
          </div>
        </div>

        {/* Right HUD Metrics (5 cols) */}
        <div className="lg:col-span-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2">
          {/* Rank & Tier */}
          <div className="rounded-xl border border-white/10 bg-night-950/80 p-3.5">
            <div className="flex items-center justify-between text-ink-muted">
              <span className="mono text-[10px] uppercase tracking-wider">Strategy Tier</span>
              <Award className="h-3.5 w-3.5 text-cyan-300" />
            </div>
            <p className="display mt-2 text-base font-bold uppercase text-white truncate">
              {strategyTier}
            </p>
            <p className="mono text-[10px] text-cyan-300 mt-0.5">
              Rank {completedCount >= 6 ? 'Class Alpha' : 'Class Beta'}
            </p>
          </div>

          {/* Missions Progress */}
          <div className="rounded-xl border border-white/10 bg-night-950/80 p-3.5">
            <div className="flex items-center justify-between text-ink-muted">
              <span className="mono text-[10px] uppercase tracking-wider">Completed</span>
              <CheckCircle className="h-3.5 w-3.5 text-gain" />
            </div>
            <p className="display mt-2 text-base font-bold text-white">
              {completedCount} <span className="text-xs font-normal text-ink-muted">/ {totalMissions}</span>
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full bg-gradient-to-r from-brand to-cyan-300 transition-all duration-500"
                style={{ width: `${(completedCount / (totalMissions || 1)) * 100}%` }}
              />
            </div>
          </div>

          {/* Overall Strategy Score */}
          <div className="rounded-xl border border-white/10 bg-night-950/80 p-3.5">
            <div className="flex items-center justify-between text-ink-muted">
              <span className="mono text-[10px] uppercase tracking-wider">Overall Score</span>
              <Flame className="h-3.5 w-3.5 text-amber-400" />
            </div>
            <p className="display mt-2 text-base font-bold text-gain">
              {overallScore > 0 ? `${overallScore}/100` : '--'}
            </p>
            <p className="mono text-[10px] text-ink-muted mt-0.5">
              {completedCount > 0 ? 'Verified Average' : 'Complete a mission'}
            </p>
          </div>

          {/* Available Rewards */}
          <div className="rounded-xl border border-white/10 bg-night-950/80 p-3.5">
            <div className="flex items-center justify-between text-ink-muted">
              <span className="mono text-[10px] uppercase tracking-wider">Available XP</span>
              <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
            </div>
            <p className="display mt-2 text-base font-bold text-cyan-200">
              +{totalAvailableXP} XP
            </p>
            <p className="mono text-[10px] text-gain mt-0.5">
              Single-claim rewards
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
