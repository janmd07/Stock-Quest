import { useEffect, useState } from 'react'
import { Clock, Flame, ShieldAlert, Sparkles, Swords, X } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { ARENA_CHALLENGES } from '@/lib/arena/challenges'
import type { ActiveChallengeSession } from '@/lib/arena/types'

interface ChallengeActiveHUDProps {
  session: ActiveChallengeSession
  onAbandon: () => void
}

export function ChallengeActiveHUD({ session, onAbandon }: ChallengeActiveHUDProps) {
  const [secondsRemaining, setSecondsRemaining] = useState(() => {
    return Math.max(0, Math.floor((session.expiresAt - Date.now()) / 1000))
  })

  const def = ARENA_CHALLENGES.find((c) => c.id === session.challengeId)

  useEffect(() => {
    const timer = setInterval(() => {
      const remaining = Math.max(0, Math.floor((session.expiresAt - Date.now()) / 1000))
      setSecondsRemaining(remaining)
    }, 1000)
    return () => clearInterval(timer)
  }, [session.expiresAt])

  if (!def) return null

  const minutes = Math.floor(secondsRemaining / 60)
  const seconds = secondsRemaining % 60
  const timeFormatted = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`

  const returnPct =
    session.startingBankroll > 0
      ? ((session.currentEquity - session.startingBankroll) / session.startingBankroll) * 100
      : 0

  const drawdownPct = session.maxObservedDrawdownPct
  const isDrawdownCritical = drawdownPct >= def.maxDrawdownPercent * 0.75

  return (
    <div className="holo relative overflow-hidden rounded-xl border border-cyan-400/30 p-4 sm:p-5 shadow-[0_0_30px_rgba(56,189,248,0.2)]">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-500/20 text-violet-300 border border-violet-400/30">
            <Swords className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="display text-base font-bold uppercase tracking-wider text-white">
                {def.title}
              </span>
              <Badge tone="violet">{def.difficulty}</Badge>
              <span className="mono text-xs font-bold text-gain flex items-center gap-1">
                <Sparkles className="h-3 w-3 text-cyan-300" />
                +{def.xpReward} XP Reward
              </span>
            </div>
            <p className="mono text-[10px] text-ink-muted">{def.subtitle}</p>
          </div>
        </div>

        {/* Abandon Button */}
        <button
          type="button"
          onClick={onAbandon}
          className="flex items-center gap-1 rounded-lg border border-white/10 px-2.5 py-1 text-xs mono text-loss hover:bg-loss/10 transition-colors"
        >
          <X className="h-3.5 w-3.5" />
          <span>Exit Challenge</span>
        </button>
      </div>

      {/* Grid of 4 Live Challenge Targets */}
      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {/* 1. Countdown Timer */}
        <div className="rounded-lg border border-white/5 bg-void/60 p-3">
          <div className="flex items-center gap-1.5 text-ink-muted text-[10px] mono uppercase tracking-wider">
            <Clock className="h-3 w-3 text-cyan-300" />
            <span>Time Left</span>
          </div>
          <p className="display num mt-1 text-2xl font-bold text-white">
            {timeFormatted}
          </p>
          <span className="mono text-[10px] text-cyan-300">
            {secondsRemaining === 0 ? 'Session Ended' : 'Real-time clock'}
          </span>
        </div>

        {/* 2. Target Return */}
        <div className="rounded-lg border border-white/5 bg-void/60 p-3">
          <div className="flex items-center gap-1.5 text-ink-muted text-[10px] mono uppercase tracking-wider">
            <Flame className="h-3 w-3 text-gain" />
            <span>Target Return</span>
          </div>
          <p
            className={`display num mt-1 text-2xl font-bold ${
              returnPct >= def.targetProfitPercent ? 'text-gain' : 'text-white'
            }`}
          >
            {returnPct.toFixed(2)}%
          </p>
          <span className="mono text-[10px] text-ink-muted">
            Target: +{def.targetProfitPercent}%
          </span>
        </div>

        {/* 3. Drawdown Limit */}
        <div className="rounded-lg border border-white/5 bg-void/60 p-3">
          <div className="flex items-center gap-1.5 text-ink-muted text-[10px] mono uppercase tracking-wider">
            <ShieldAlert className="h-3 w-3 text-loss" />
            <span>Peak Drawdown</span>
          </div>
          <p
            className={`display num mt-1 text-2xl font-bold ${
              isDrawdownCritical ? 'text-loss' : 'text-white'
            }`}
          >
            {drawdownPct.toFixed(2)}%
          </p>
          <span className="mono text-[10px] text-ink-muted">
            Max Cap: {def.maxDrawdownPercent}%
          </span>
        </div>

        {/* 4. Trades Met */}
        <div className="rounded-lg border border-white/5 bg-void/60 p-3">
          <div className="flex items-center gap-1.5 text-ink-muted text-[10px] mono uppercase tracking-wider">
            <Sparkles className="h-3 w-3 text-amber-300" />
            <span>Trades Executed</span>
          </div>
          <p className="display num mt-1 text-2xl font-bold text-white">
            {session.completedTradesCount}{' '}
            <span className="text-xs font-normal text-ink-muted">/ {def.minTradesRequired}</span>
          </p>
          <span className="mono text-[10px] text-ink-muted">
            {session.completedTradesCount >= def.minTradesRequired ? 'Condition met' : 'Min required'}
          </span>
        </div>
      </div>

      {/* Advisory bar */}
      <div className="mt-3 flex items-center justify-between text-[11px] mono text-ink-muted border-t border-white/5 pt-2">
        <span>Objective: {def.objective}</span>
        <span className="text-amber-300 hidden sm:inline">{def.riskConstraint}</span>
      </div>
    </div>
  )
}
