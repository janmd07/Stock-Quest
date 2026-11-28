import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, RotateCcw, Sparkles, Trophy, X, XCircle } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import type { MissionEvaluationResult, StrategyMission } from '@/lib/lab/types'

interface MissionResultModalProps {
  result: MissionEvaluationResult | null
  mission: StrategyMission | null
  isFirstTimeClaim: boolean
  onClose: () => void
  onRetry: () => void
  onNextMission?: () => void
}

export function MissionResultModal({
  result,
  mission,
  isFirstTimeClaim,
  onClose,
  onRetry,
  onNextMission,
}: MissionResultModalProps) {
  if (!result || !mission) return null

  const isPassed = result.passed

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
          className="holo relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-cyan-400/30 p-6 sm:p-8 shadow-[0_0_60px_rgba(56,189,248,0.25)]"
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

          {/* Top Result Banner */}
          <div className="flex items-center gap-3">
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-xl border ${
                isPassed
                  ? 'border-gain/40 bg-gain/10 text-gain shadow-[0_0_20px_rgba(34,197,94,0.3)]'
                  : 'border-loss/40 bg-loss/10 text-loss shadow-[0_0_20px_rgba(239,68,68,0.3)]'
              }`}
            >
              {isPassed ? <Trophy className="h-6 w-6" /> : <XCircle className="h-6 w-6" />}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <Badge tone={isPassed ? 'cyan' : 'amber'}>
                  {isPassed ? 'Mission Accomplished' : 'Parameters Unmet'}
                </Badge>
                <Badge tone={result.tier === 'S' ? 'cyan' : result.tier === 'A' ? 'violet' : 'blue'}>
                  Tier: {result.tier}-Rank
                </Badge>
              </div>

              <h2 className="display mt-1 text-2xl font-bold uppercase text-white sm:text-3xl">
                {isPassed ? 'Mission Conquered' : 'Strategic Adjustment Needed'}
              </h2>
            </div>
          </div>

          <p className="mt-3 text-xs text-ink-2 leading-relaxed sm:text-sm">
            {mission.title} // {mission.subtitle}
          </p>

          {/* Score & Sub-scores Matrix */}
          <div className="mt-6 rounded-xl border border-white/10 bg-night-950/80 p-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <span className="mono text-xs uppercase tracking-wider text-ink-muted">
                Final Strategy Performance
              </span>
              <span className={`display text-2xl font-bold ${isPassed ? 'text-gain' : 'text-loss'}`}>
                {result.finalScore}/100
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 mono text-xs">
              <div className="rounded-lg border border-white/5 bg-void/50 p-2.5 text-center">
                <span className="text-ink-muted text-[10px] uppercase">Accuracy</span>
                <p className="display mt-1 text-base font-bold text-white">
                  {result.accuracyScore}/40
                </p>
              </div>

              <div className="rounded-lg border border-white/5 bg-void/50 p-2.5 text-center">
                <span className="text-ink-muted text-[10px] uppercase">Risk Defense</span>
                <p className="display mt-1 text-base font-bold text-cyan-300">
                  {result.riskScore}/25
                </p>
              </div>

              <div className="rounded-lg border border-white/5 bg-void/50 p-2.5 text-center">
                <span className="text-ink-muted text-[10px] uppercase">Diversification</span>
                <p className="display mt-1 text-base font-bold text-violet-300">
                  {result.diversificationScore}/25
                </p>
              </div>

              <div className="rounded-lg border border-white/5 bg-void/50 p-2.5 text-center">
                <span className="text-ink-muted text-[10px] uppercase">Objective</span>
                <p className="display mt-1 text-base font-bold text-gain">
                  {result.objectiveScore}/10
                </p>
              </div>
            </div>
          </div>

          {/* Feedback Points Checklist */}
          <div className="mt-5 space-y-2">
            <h4 className="mono text-xs uppercase tracking-wider text-ink-muted">
              Evaluation Log & Feedback
            </h4>
            <div className="space-y-1.5 rounded-xl border border-white/10 bg-night-950/70 p-4 text-xs">
              {result.feedback.map((point, i) => (
                <div key={i} className="flex items-start gap-2 text-ink-2 leading-relaxed">
                  <span className="mt-0.5 text-cyan-400">•</span>
                  <span>{point}</span>
                </div>
              ))}
            </div>
          </div>

          {/* XP Celebration Bar */}
          {isPassed && (
            <div className="mt-5 flex items-center justify-between rounded-xl border border-gain/30 bg-gain/10 p-4">
              <div className="flex items-center gap-3">
                <Sparkles className="h-5 w-5 text-gain" />
                <div>
                  <p className="text-xs font-bold text-white">
                    {isFirstTimeClaim ? 'Mission Reward Credited!' : 'Replay Completed'}
                  </p>
                  <p className="text-[11px] text-ink-muted">
                    {isFirstTimeClaim
                      ? `+${mission.xpReward} XP awarded to DemoStrategist player profile.`
                      : 'High score recorded in Strategy Lab history. (XP already claimed)'}
                  </p>
                </div>
              </div>
              <span className="mono text-lg font-bold text-gain">
                +{mission.xpReward} XP
              </span>
            </div>
          )}

          {/* Actions */}
          <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="secondary" size="md" onClick={onClose} className="text-xs">
              Back to Strategy Lab
            </Button>

            {!isPassed && (
              <Button variant="primary" size="md" onClick={onRetry} className="text-xs">
                <RotateCcw className="h-3.5 w-3.5" />
                Retry Mission
              </Button>
            )}

            {isPassed && onNextMission && (
              <Button variant="primary" size="md" onClick={onNextMission} className="text-xs">
                <span>Next Mission</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
