import { motion } from 'framer-motion'
import { Award, Flame, Shield, Sparkles } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { DEMO_PLAYER_PROFILE } from '@/data/dashboard'

export function PlayerOverview({ bonusXP = 0 }: { bonusXP?: number } = {}) {
  const profile = DEMO_PLAYER_PROFILE
  const totalXP = profile.xpCurrent + bonusXP
  const xpPercent = Math.min(100, Math.round((totalXP / profile.xpNextLevel) * 100))

  return (
    <section
      aria-label="Player profile overview"
      className="holo scanlines relative overflow-hidden rounded-xl border border-white/10 p-5 sm:p-6 lg:p-7 shadow-card"
    >
      {/* ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-brand/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-16 -bottom-16 h-64 w-64 rounded-full bg-violet-quest/20 blur-3xl"
      />

      <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Left: Avatar & Identity */}
        <div className="flex items-start gap-4 sm:gap-5">
          {/* Avatar with holographic ring */}
          <div className="relative shrink-0">
            <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-night-800 via-night-900 to-void p-1 shadow-[0_0_24px_rgba(56,189,248,0.35)] sm:h-20 sm:w-20">
              {/* Outer decorative ring */}
              <div
                aria-hidden="true"
                className="absolute inset-0 rounded-2xl border border-cyan-300/40"
              />
              <div
                aria-hidden="true"
                className="absolute -inset-1 rounded-[18px] border border-brand/20 animate-pulse-dot opacity-75"
              />
              {/* Avatar Insignia */}
              <div className="flex h-full w-full items-center justify-center rounded-xl bg-gradient-to-tr from-brand-deep via-brand to-violet-quest">
                <Shield className="h-8 w-8 text-white drop-shadow-[0_0_8px_rgba(165,243,252,0.8)] sm:h-10 sm:w-10" />
              </div>
            </div>
            {/* Level badge pill floating */}
            <span className="mono absolute -bottom-2 -right-1.5 flex items-center gap-1 rounded-full border border-violet-400/50 bg-night-950 px-2 py-0.5 text-[10px] font-bold text-violet-300 shadow-md">
              <Sparkles className="h-2.5 w-2.5 text-cyan-300" />
              Lvl {profile.level}
            </span>
          </div>

          {/* User info */}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {profile.username}
              </h1>
              <Badge tone="cyan">Demo Profile</Badge>
              <Badge tone="amber">Sample Data</Badge>
            </div>

            <p className="mt-1 flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.12em] text-brand-soft sm:text-base">
              <span>{profile.title}</span>
              <span className="text-white/30">•</span>
              <span className="mono text-xs font-normal text-cyan-200">{profile.rankTier}</span>
            </p>

            <p className="mt-2 text-xs text-ink-2 italic sm:text-sm">
              &ldquo;{profile.status}&rdquo;
            </p>
          </div>
        </div>

        {/* Right: XP Progression & Rank Badge */}
        <div className="flex flex-col gap-4 rounded-lg border border-white/10 bg-void/60 p-4 sm:min-w-[320px] lg:max-w-md">
          {/* XP Header */}
          <div className="flex items-center justify-between text-xs">
            <span className="mono flex items-center gap-1.5 uppercase tracking-wider text-ink-muted">
              <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
              Experience Points
            </span>
            <span className="mono num font-bold text-white">
              {totalXP.toLocaleString()} / {profile.xpNextLevel.toLocaleString()}{' '}
              <span className="text-cyan-300">XP</span>
            </span>
          </div>

          {/* Progress Bar */}
          <div className="relative h-3 w-full overflow-hidden rounded-full bg-night-900 border border-white/10">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${xpPercent}%` }}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
              className="h-full rounded-full bg-gradient-to-r from-violet-quest via-brand-soft to-cyan-300 shadow-[0_0_12px_rgba(56,189,248,0.7)]"
            />
          </div>

          {/* Sub metrics */}
          <div className="flex items-center justify-between text-[11px]">
            <div className="flex items-center gap-1.5 text-ink-2">
              <span className="mono text-ink-muted">Current Rank:</span>
              <span className="mono font-semibold text-white flex items-center gap-1">
                <Award className="h-3 w-3 text-amber-300" />
                {profile.rank}
              </span>
            </div>

            <div className="flex items-center gap-1.5 text-ink-2">
              <span className="mono text-ink-muted">Win Streak:</span>
              <span className="mono font-semibold text-gain flex items-center gap-0.5">
                <Flame className="h-3 w-3 text-gain" />
                {profile.winStreak} Rounds
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
