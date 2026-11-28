import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle, CheckCircle2, LogOut, Sparkles, Swords, User, X } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import type { ChallengeParticipation, CommunityChallenge } from '@/lib/community/types'

interface ChallengeDetailsModalProps {
  challenge: CommunityChallenge | null
  participation?: ChallengeParticipation
  isOpen: boolean
  onClose: () => void
  onJoin: (challenge: CommunityChallenge) => void
  onLeave: (challengeId: string) => void
  onLaunchGameplay: (challenge: CommunityChallenge) => void
}

export function ChallengeDetailsModal({
  challenge,
  participation,
  isOpen,
  onClose,
  onJoin,
  onLeave,
  onLaunchGameplay,
}: ChallengeDetailsModalProps) {
  if (!isOpen || !challenge) return null

  const isEnrolled = participation && participation.status === 'ACTIVE'
  const isCompleted = participation && participation.status === 'COMPLETED'
  const isFailed = participation && participation.status === 'FAILED'

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-void/80 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 16 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          role="dialog"
          aria-modal="true"
          className="holo relative z-10 w-full max-w-xl max-h-[85vh] overflow-y-auto rounded-2xl border border-cyan-400/30 p-6 sm:p-8 shadow-[0_0_60px_rgba(56,189,248,0.25)]"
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

          {/* Badges */}
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="cyan">{challenge.category.toUpperCase()}</Badge>
            <Badge
              tone={
                challenge.difficulty === 'Beginner'
                  ? 'cyan'
                  : challenge.difficulty === 'Intermediate'
                    ? 'blue'
                    : 'violet'
              }
            >
              {challenge.difficulty}
            </Badge>
            {challenge.isFeatured && <Badge tone="amber">Featured</Badge>}
            <span className="mono text-xs font-bold text-gain ml-auto">
              +{challenge.xpReward} XP Reward
            </span>
          </div>

          {/* Title & Creator */}
          <h2 className="display mt-3 text-xl font-bold uppercase text-white sm:text-2xl">
            {challenge.title}
          </h2>

          <div className="mt-1 flex items-center gap-2 text-xs mono text-ink-muted">
            <User className="h-3.5 w-3.5 text-cyan-300" />
            <span>
              Architect: <strong className="text-white">{challenge.creator.name}</strong>
              {challenge.creator.badge ? ` (${challenge.creator.badge})` : ''}
            </span>
            <span>•</span>
            <span>{challenge.participantsCount} Enrolled</span>
          </div>

          {/* Description */}
          <p className="mt-4 text-xs text-ink-2 leading-relaxed sm:text-sm">
            {challenge.description}
          </p>

          {/* Target Rules Matrix */}
          <div className="mt-5 rounded-xl border border-white/10 bg-night-950/80 p-4">
            <h3 className="mono text-[10px] uppercase tracking-wider text-ink-muted mb-3">
              Execution Constraints & Parameters
            </h3>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 mono text-xs">
              <div className="rounded-lg border border-white/5 bg-void/50 p-2.5">
                <span className="text-[10px] text-ink-muted uppercase">Bankroll</span>
                <p className="display mt-1 text-sm font-bold text-white">
                  ${challenge.startingBankroll.toLocaleString()}
                </p>
              </div>

              <div className="rounded-lg border border-white/5 bg-void/50 p-2.5">
                <span className="text-[10px] text-ink-muted uppercase">Duration</span>
                <p className="display mt-1 text-sm font-bold text-white">
                  {challenge.durationMinutes} Min
                </p>
              </div>

              <div className="rounded-lg border border-white/5 bg-void/50 p-2.5">
                <span className="text-[10px] text-gain uppercase">Target</span>
                <p className="display mt-1 text-sm font-bold text-gain">
                  +{challenge.targetProfitPercent}%
                </p>
              </div>

              <div className="rounded-lg border border-white/5 bg-void/50 p-2.5">
                <span className="text-[10px] text-loss uppercase">Max Drawdown</span>
                <p className="display mt-1 text-sm font-bold text-loss">
                  {challenge.maxDrawdownPercent}%
                </p>
              </div>
            </div>
          </div>

          {/* Participation Status Banner (if enrolled) */}
          {isEnrolled && (
            <div className="mt-4 rounded-xl border border-cyan-400/30 bg-cyan-400/10 p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-cyan-300" />
                  <span className="display text-sm font-bold uppercase text-white">
                    Active Participation Session
                  </span>
                </div>
                <Badge tone="cyan">In Progress</Badge>
              </div>
              <p className="mt-1 text-xs text-ink-2">
                Your session is active with isolated virtual bankroll. Launch gameplay to execute simulated trades.
              </p>
            </div>
          )}

          {isCompleted && (
            <div className="mt-4 rounded-xl border border-gain/30 bg-gain/10 p-4">
              <div className="flex items-center gap-2 text-gain">
                <CheckCircle2 className="h-4 w-4" />
                <span className="display text-sm font-bold uppercase">
                  Challenge Conquered!
                </span>
              </div>
              <p className="mt-1 text-xs text-ink-2">
                You successfully conquered this challenge. Reward of +{challenge.xpReward} XP has been credited.
              </p>
            </div>
          )}

          {isFailed && (
            <div className="mt-4 rounded-xl border border-loss/30 bg-loss/10 p-4">
              <div className="flex items-center gap-2 text-loss">
                <AlertCircle className="h-4 w-4" />
                <span className="display text-sm font-bold uppercase">
                  Session Terminated
                </span>
              </div>
              <p className="mt-1 text-xs text-ink-2">
                {participation.failureReason || 'Drawdown ceiling breached or duration expired. You can rejoin for a fresh attempt.'}
              </p>
            </div>
          )}

          {/* Actions */}
          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
            <Button variant="secondary" size="md" onClick={onClose} className="text-xs">
              Close
            </Button>

            <div className="flex items-center gap-2.5">
              {isEnrolled ? (
                <>
                  <Button
                    variant="ghost"
                    size="md"
                    onClick={() => {
                      onLeave(challenge.id)
                      onClose()
                    }}
                    className="text-xs text-loss hover:text-loss"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Abandon
                  </Button>
                  <Button
                    variant="primary"
                    size="md"
                    onClick={() => {
                      onClose()
                      onLaunchGameplay(challenge)
                    }}
                    className="text-xs"
                  >
                    <Swords className="h-3.5 w-3.5" />
                    Resume Challenge Gameplay
                  </Button>
                </>
              ) : (
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => {
                    onJoin(challenge)
                    onClose()
                    onLaunchGameplay(challenge)
                  }}
                  className="text-xs"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Join & Launch Gameplay
                </Button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
