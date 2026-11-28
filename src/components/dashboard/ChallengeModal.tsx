import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle, CheckCircle, Sparkles, Target, X } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import type { FeaturedChallengeItem } from '@/data/dashboard'

interface ChallengeModalProps {
  challenge: FeaturedChallengeItem | null
  onClose: () => void
  onAcceptPractice: (challenge: FeaturedChallengeItem) => void
  onLaunchArena?: () => void
}

export function ChallengeModal({
  challenge,
  onClose,
  onAcceptPractice,
  onLaunchArena,
}: ChallengeModalProps) {
  if (!challenge) return null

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
          aria-labelledby="challenge-modal-title"
          className="holo relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border border-cyan-400/30 p-6 sm:p-8 shadow-[0_0_60px_rgba(56,189,248,0.25)]"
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

          {/* Header */}
          <div className="flex items-center gap-2">
            <Badge tone={challenge.tone}>{challenge.difficulty}</Badge>
            <Badge tone="cyan">{challenge.estimatedTime}</Badge>
            <Badge tone="amber">Phase 3 Preview</Badge>
          </div>

          <h2
            id="challenge-modal-title"
            className="display mt-3 text-2xl font-bold uppercase text-white sm:text-3xl"
          >
            {challenge.title}
          </h2>
          <p className="mono mt-1 text-xs text-cyan-300 uppercase tracking-widest">
            {challenge.subtitle}
          </p>

          {/* Summary */}
          <div className="mt-5 rounded-xl border border-white/10 bg-night-950/70 p-4">
            <h3 className="mono text-xs uppercase tracking-wider text-ink-muted flex items-center gap-1.5">
              <Target className="h-4 w-4 text-brand-soft" />
              Strategic Objective
            </h3>
            <p className="mt-2 text-sm text-ink leading-relaxed">
              {challenge.summary}
            </p>
          </div>

          {/* Deep Details */}
          <div className="mt-4 space-y-3">
            <div className="text-xs text-ink-2 leading-relaxed">
              <strong className="text-white">Simulation Mechanics: </strong>
              {challenge.details}
            </div>
            <div className="flex items-center gap-2 text-xs text-ink-muted">
              <strong className="text-ink-2">Prerequisites:</strong>
              <span>{challenge.prerequisites}</span>
            </div>
          </div>

          {/* Reward preview */}
          <div className="mt-6 flex items-center justify-between rounded-lg border border-cyan-400/20 bg-cyan-400/5 p-3.5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-cyan-300" />
              <div>
                <p className="text-xs font-semibold text-white">Estimated XP Reward</p>
                <p className="text-[11px] text-ink-muted">Credited to DemoStrategist upon completion</p>
              </div>
            </div>
            <span className="mono text-lg font-bold text-gain">+{challenge.xpReward} XP</span>
          </div>

          {/* Informative Coming Soon notice */}
          <div className="mt-4 flex items-start gap-2.5 rounded-lg border border-brand/20 bg-brand/5 p-3 text-xs text-brand-soft">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-cyan-300" />
            <div>
              <strong className="text-white">Interactive Gameplay Coming in Phase 3:</strong> Full algorithmic market execution, live trade orders, and leaderboard settlement will open in the next phase.
            </div>
          </div>

          {/* Actions */}
          <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={onClose}>
              Dismiss
            </Button>
            {onLaunchArena ? (
              <Button
                variant="primary"
                onClick={() => {
                  onClose()
                  onLaunchArena()
                }}
              >
                <Sparkles className="h-4 w-4" />
                Launch in Trading Arena
              </Button>
            ) : (
              <Button onClick={() => onAcceptPractice(challenge)}>
                <CheckCircle className="h-4 w-4" />
                Join Simulation Queue
              </Button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
