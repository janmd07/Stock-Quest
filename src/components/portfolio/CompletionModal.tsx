import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Trophy, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import type { PortfolioAnalyticsResult } from '@/lib/portfolioMath'

interface CompletionModalProps {
  isOpen: boolean
  onClose: () => void
  portfolioName: string
  analytics: PortfolioAnalyticsResult
  stockCount: number
  isFirstTimeCompletion: boolean
  onReturnToDashboard: () => void
}

export function CompletionModal({
  isOpen,
  onClose,
  portfolioName,
  analytics,
  stockCount,
  isFirstTimeCompletion,
  onReturnToDashboard,
}: CompletionModalProps) {
  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-void/85 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 24 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="completion-title"
          className="holo relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border border-cyan-400/40 p-6 sm:p-8 shadow-[0_0_80px_rgba(56,189,248,0.35)]"
        >
          {/* Ambient celebration glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-gradient-to-b from-cyan-400/30 via-brand/20 to-transparent blur-3xl"
          />

          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close completion dialog"
            className="absolute right-4 top-4 rounded-lg p-2 text-ink-muted hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="h-5 w-5" />
          </button>

          {/* Celebration Header */}
          <div className="text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-brand-deep via-brand to-cyan-300 text-white shadow-[0_0_30px_rgba(56,189,248,0.7)] animate-bounce">
              <Trophy className="h-8 w-8 text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]" />
            </div>

            <p className="mono mt-4 text-xs font-bold uppercase tracking-[0.25em] text-cyan-300">
              Portfolio Construction Complete
            </p>
            <h2
              id="completion-title"
              className="display mt-1 text-2xl font-bold uppercase text-white sm:text-3xl"
            >
              {portfolioName}
            </h2>
            <p className="mt-1 text-xs text-ink-2">
              Valid tactical allocation successfully verified and saved to local storage.
            </p>
          </div>

          {/* XP Reward Banner */}
          <div className="mt-6 rounded-xl border border-gain/30 bg-gain/10 p-4 text-center">
            {isFirstTimeCompletion ? (
              <div>
                <span className="mono text-[10px] uppercase tracking-wider text-gain">
                  Milestone Reward Awarded
                </span>
                <p className="display mt-1 text-3xl font-bold text-gain">
                  +350 XP
                </p>
                <p className="text-[11px] text-ink-2 mt-1">
                  Credited to <strong>DemoStrategist</strong> (Simulated Progression).
                </p>
              </div>
            ) : (
              <div>
                <span className="mono text-[10px] uppercase tracking-wider text-cyan-300">
                  Portfolio Updated
                </span>
                <p className="display mt-1 text-xl font-bold text-white">
                  Strategy Saved
                </p>
                <p className="text-[11px] text-ink-muted mt-0.5">
                  Completion XP was previously claimed for this portfolio build.
                </p>
              </div>
            )}
          </div>

          {/* Strategic Metrics Summary */}
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-white/10 bg-night-950/70 p-3 text-center">
              <span className="mono text-[9px] uppercase tracking-wider text-ink-muted block">
                Assets
              </span>
              <span className="display text-lg font-bold text-white mt-1 block">
                {stockCount}
              </span>
            </div>

            <div className="rounded-lg border border-white/10 bg-night-950/70 p-3 text-center">
              <span className="mono text-[9px] uppercase tracking-wider text-ink-muted block">
                Invested
              </span>
              <span className="display text-lg font-bold text-cyan-300 mt-1 block">
                {analytics.investedPercentage.toFixed(0)}%
              </span>
            </div>

            <div className="rounded-lg border border-white/10 bg-night-950/70 p-3 text-center">
              <span className="mono text-[9px] uppercase tracking-wider text-ink-muted block">
                Diversification
              </span>
              <span className="display text-lg font-bold text-white mt-1 block">
                {analytics.diversificationScore}/100
              </span>
            </div>

            <div className="rounded-lg border border-white/10 bg-night-950/70 p-3 text-center">
              <span className="mono text-[9px] uppercase tracking-wider text-ink-muted block">
                Risk Tier
              </span>
              <span className="display text-lg font-bold text-white mt-1 block">
                {analytics.riskCategory}
              </span>
            </div>
          </div>

          {/* Sector breakdown list */}
          <div className="mt-4 rounded-xl border border-white/10 bg-void/70 p-3.5">
            <span className="mono text-[10px] uppercase tracking-wider text-ink-muted block mb-2">
              Sector Distribution
            </span>
            <div className="flex flex-wrap gap-2">
              {analytics.sectorExposures.map((sec) => (
                <div
                  key={sec.sector}
                  className="flex items-center gap-1.5 rounded bg-night-900 border border-white/10 px-2 py-1 text-xs"
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: sec.color }}
                  />
                  <span className="text-white font-medium">{sec.sector}:</span>
                  <span className="mono text-cyan-300">{sec.percentage.toFixed(1)}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={onClose}>
              Keep Tweaking
            </Button>
            <Button onClick={onReturnToDashboard}>
              <span>Return to Dashboard</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
