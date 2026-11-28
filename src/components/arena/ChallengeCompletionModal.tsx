import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle, ArrowRight, RotateCcw, Trophy, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { ARENA_CHALLENGES } from '@/lib/arena/challenges'
import type { ActiveChallengeSession } from '@/lib/arena/types'

interface ChallengeCompletionModalProps {
  session: ActiveChallengeSession | null
  isFirstTimeClaim: boolean
  onClose: () => void
  onRetry: () => void
  onReturnToDashboard: () => void
}

export function ChallengeCompletionModal({
  session,
  isFirstTimeClaim,
  onClose,
  onRetry,
  onReturnToDashboard,
}: ChallengeCompletionModalProps) {
  if (!session || (session.status !== 'WON' && session.status !== 'FAILED')) {
    return null
  }

  const def = ARENA_CHALLENGES.find((c) => c.id === session.challengeId)
  if (!def) return null

  const isWon = session.status === 'WON'
  const netReturnPct =
    session.startingBankroll > 0
      ? ((session.currentEquity - session.startingBankroll) / session.startingBankroll) * 100
      : 0

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-void/85 backdrop-blur-md"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 24 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          role="dialog"
          aria-modal="true"
          className={`holo relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border p-6 sm:p-8 shadow-card ${
            isWon
              ? 'border-cyan-400/40 shadow-[0_0_80px_rgba(56,189,248,0.35)]'
              : 'border-loss/40 shadow-[0_0_80px_rgba(251,113,133,0.25)]'
          }`}
        >
          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="absolute right-4 top-4 rounded-lg p-2 text-ink-muted hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Icon Header */}
          <div className="text-center">
            <div
              className={`mx-auto flex h-16 w-16 items-center justify-center rounded-2xl ${
                isWon
                  ? 'bg-gradient-to-tr from-brand-deep via-brand to-cyan-300 text-white shadow-[0_0_30px_rgba(56,189,248,0.7)] animate-bounce'
                  : 'bg-loss/20 text-loss border border-loss/30'
              }`}
            >
              {isWon ? <Trophy className="h-8 w-8 text-white" /> : <AlertCircle className="h-8 w-8" />}
            </div>

            <p
              className={`mono mt-4 text-xs font-bold uppercase tracking-[0.25em] ${
                isWon ? 'text-cyan-300' : 'text-loss'
              }`}
            >
              {isWon ? 'Challenge Conquered' : 'Challenge Terminated'}
            </p>

            <h2 className="display mt-1 text-2xl font-bold uppercase text-white sm:text-3xl">
              {def.title}
            </h2>

            <p className="mt-1 text-xs text-ink-2">
              {isWon
                ? 'Strategic objectives completed within defined risk and time parameters.'
                : session.failureReason || 'Risk parameters breached or time ran out.'}
            </p>
          </div>

          {/* XP Reward (Won) or Failure explanation */}
          {isWon ? (
            <div className="mt-6 rounded-xl border border-gain/30 bg-gain/10 p-4 text-center">
              {isFirstTimeClaim ? (
                <div>
                  <span className="mono text-[10px] uppercase tracking-wider text-gain">
                    Milestone XP Awarded
                  </span>
                  <p className="display mt-1 text-3xl font-bold text-gain">
                    +{def.xpReward} XP
                  </p>
                  <p className="text-[11px] text-ink-2 mt-1">
                    Credited to <strong>DemoStrategist</strong> (Single Claim Integrity Verified).
                  </p>
                </div>
              ) : (
                <div>
                  <span className="mono text-[10px] uppercase tracking-wider text-cyan-300">
                    Victory Replay
                  </span>
                  <p className="display mt-1 text-xl font-bold text-white">
                    Challenge Completed
                  </p>
                  <p className="text-[11px] text-ink-muted mt-0.5">
                    Completion XP was previously claimed for this challenge.
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="mt-6 rounded-xl border border-loss/20 bg-loss/5 p-3.5 text-xs text-loss leading-relaxed text-center">
              <strong>Review Strategy:</strong> Manage position size more strictly to protect against peak drawdown during simulated market volatility.
            </div>
          )}

          {/* Performance Stats Grid */}
          <div className="mt-5 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-lg border border-white/10 bg-night-950/70 p-3">
              <span className="mono text-[9px] uppercase tracking-wider text-ink-muted block">
                Net Return
              </span>
              <span
                className={`display text-lg font-bold mt-1 block ${
                  netReturnPct >= 0 ? 'text-gain' : 'text-loss'
                }`}
              >
                {netReturnPct >= 0 ? '+' : ''}{netReturnPct.toFixed(2)}%
              </span>
            </div>

            <div className="rounded-lg border border-white/10 bg-night-950/70 p-3">
              <span className="mono text-[9px] uppercase tracking-wider text-ink-muted block">
                Peak Drawdown
              </span>
              <span className="display text-lg font-bold text-white mt-1 block">
                {session.maxObservedDrawdownPct.toFixed(2)}%
              </span>
            </div>

            <div className="rounded-lg border border-white/10 bg-night-950/70 p-3">
              <span className="mono text-[9px] uppercase tracking-wider text-ink-muted block">
                Trades Met
              </span>
              <span className="display text-lg font-bold text-white mt-1 block">
                {session.completedTradesCount} / {def.minTradesRequired}
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:justify-end">
            {!isWon && (
              <Button variant="secondary" onClick={onRetry}>
                <RotateCcw className="h-4 w-4" />
                <span>Retry Challenge</span>
              </Button>
            )}
            <Button onClick={onClose} variant={isWon ? 'secondary' : 'ghost'}>
              <span>Close</span>
            </Button>
            {isWon && (
              <Button onClick={onReturnToDashboard}>
                <span>Return to Dashboard</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
