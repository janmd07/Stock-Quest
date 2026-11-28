import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Plus, Sparkles, X } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { ALLOWED_XP_REWARDS, validateChallengeCreation, type CreateChallengeInput } from '@/lib/community/challengeValidator'
import { saveCommunityChallenge } from '@/lib/community/communityStorage'
import type { ChallengeCategory, ChallengeDifficulty, CommunityChallenge } from '@/lib/community/types'

interface CreateChallengeModalProps {
  isOpen: boolean
  onClose: () => void
  onChallengeCreated: (challenge: CommunityChallenge) => void
}

export function CreateChallengeModal({
  isOpen,
  onClose,
  onChallengeCreated,
}: CreateChallengeModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1)

  const [form, setForm] = useState<CreateChallengeInput>({
    title: '',
    description: '',
    category: 'trading',
    difficulty: 'Intermediate',
    startingBankroll: 100_000,
    durationMinutes: 15,
    targetProfitPercent: 5.0,
    maxDrawdownPercent: 6.0,
    minTradesRequired: 5,
    xpReward: 350,
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  if (!isOpen) return null

  const handleNext = () => {
    const val = validateChallengeCreation(form)
    if (step === 1) {
      if (val.errors.title || val.errors.description) {
        setErrors(val.errors)
        return
      }
      setErrors({})
      setStep(2)
    } else if (step === 2) {
      if (
        val.errors.startingBankroll ||
        val.errors.durationMinutes ||
        val.errors.targetProfitPercent ||
        val.errors.maxDrawdownPercent ||
        val.errors.minTradesRequired
      ) {
        setErrors(val.errors)
        return
      }
      setErrors({})
      setStep(3)
    }
  }

  const handlePublish = () => {
    const val = validateChallengeCreation(form)
    if (!val.isValid) {
      setErrors(val.errors)
      return
    }

    const newChallenge: CommunityChallenge = {
      id: `comm-user-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      difficulty: form.difficulty,
      creator: {
        name: 'DemoStrategist',
        isUser: true,
        badge: 'Challenge Architect',
      },
      startingBankroll: form.startingBankroll,
      durationMinutes: form.durationMinutes,
      targetProfitPercent: form.targetProfitPercent,
      maxDrawdownPercent: form.maxDrawdownPercent,
      minTradesRequired: form.minTradesRequired,
      xpReward: form.xpReward,
      participantsCount: 1, // Creator is participant 1
      createdAt: Date.now(),
    }

    saveCommunityChallenge(newChallenge)
    onChallengeCreated(newChallenge)
    toast.success('Challenge Published to Community Hub!', {
      description: `"${newChallenge.title}" is now available for tactical simulation.`,
    })
    onClose()
  }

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

          {/* Header */}
          <div className="flex items-center gap-2">
            <Plus className="h-5 w-5 text-cyan-300" />
            <h2 className="display text-xl font-bold uppercase text-white sm:text-2xl">
              Challenge Creator Wizard
            </h2>
            <Badge tone="cyan">Step {step} of 3</Badge>
          </div>
          <p className="mt-1 text-xs text-ink-2">
            Architect custom tactical scenarios with isolated bankrolls, timing constraints, and risk targets.
          </p>

          {/* Stepper Progress Bar */}
          <div className="mt-4 flex items-center gap-2">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                  s <= step ? 'bg-cyan-400' : 'bg-white/10'
                }`}
              />
            ))}
          </div>

          {/* Step 1: Concept & Category */}
          {step === 1 && (
            <div className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-white">
                  Challenge Title *
                </label>
                <input
                  type="text"
                  placeholder="e.g. The Silicon Valley Rebound Sprint"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  maxLength={60}
                  className="mt-1.5 w-full rounded-lg border border-white/20 bg-void px-3.5 py-2.5 text-sm text-white placeholder-ink-muted focus:border-cyan-400 focus:outline-none"
                />
                {errors.title && <p className="mt-1 text-xs text-loss">{errors.title}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-white">
                  Strategic Mission Briefing *
                </label>
                <textarea
                  rows={3}
                  placeholder="Explain the background scenario, market conditions, and objectives..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  maxLength={300}
                  className="mt-1.5 w-full rounded-lg border border-white/20 bg-void p-3 text-xs text-white placeholder-ink-muted focus:border-cyan-400 focus:outline-none"
                />
                {errors.description && <p className="mt-1 text-xs text-loss">{errors.description}</p>}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-white">
                    Gameplay Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value as ChallengeCategory })}
                    className="mt-1.5 w-full rounded-lg border border-white/20 bg-void px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                  >
                    <option value="trading">Trading Arena (Order Execution)</option>
                    <option value="portfolio">Portfolio Builder (Asset Allocation)</option>
                    <option value="strategy">Strategy Lab (Forensic Scenario)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-white">
                    Difficulty Rating
                  </label>
                  <select
                    value={form.difficulty}
                    onChange={(e) => setForm({ ...form, difficulty: e.target.value as ChallengeDifficulty })}
                    className="mt-1.5 w-full rounded-lg border border-white/20 bg-void px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                  >
                    <option value="Beginner">Beginner (Novice)</option>
                    <option value="Intermediate">Intermediate (Tactical)</option>
                    <option value="Advanced">Advanced (Elite)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Financial Rules */}
          {step === 2 && (
            <div className="mt-6 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-white">
                    Starting Virtual Bankroll ($)
                  </label>
                  <input
                    type="number"
                    min="10000"
                    max="250000"
                    step="5000"
                    value={form.startingBankroll}
                    onChange={(e) => setForm({ ...form, startingBankroll: Number(e.target.value) })}
                    className="mono mt-1.5 w-full rounded-lg border border-white/20 bg-void px-3.5 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                  />
                  {errors.startingBankroll && <p className="mt-1 text-xs text-loss">{errors.startingBankroll}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-white">
                    Duration (Minutes)
                  </label>
                  <input
                    type="number"
                    min="5"
                    max="60"
                    step="5"
                    value={form.durationMinutes}
                    onChange={(e) => setForm({ ...form, durationMinutes: Number(e.target.value) })}
                    className="mono mt-1.5 w-full rounded-lg border border-white/20 bg-void px-3.5 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                  />
                  {errors.durationMinutes && <p className="mt-1 text-xs text-loss">{errors.durationMinutes}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-gain">
                    Target Return (%)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    step="0.5"
                    value={form.targetProfitPercent}
                    onChange={(e) => setForm({ ...form, targetProfitPercent: Number(e.target.value) })}
                    className="mono mt-1.5 w-full rounded-lg border border-white/20 bg-void px-3 py-2 text-xs text-gain font-bold focus:border-cyan-400 focus:outline-none"
                  />
                  {errors.targetProfitPercent && <p className="mt-1 text-xs text-loss">{errors.targetProfitPercent}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-loss">
                    Max Drawdown Limit (%)
                  </label>
                  <input
                    type="number"
                    min="2"
                    max="20"
                    step="0.5"
                    value={form.maxDrawdownPercent}
                    onChange={(e) => setForm({ ...form, maxDrawdownPercent: Number(e.target.value) })}
                    className="mono mt-1.5 w-full rounded-lg border border-white/20 bg-void px-3 py-2 text-xs text-loss font-bold focus:border-cyan-400 focus:outline-none"
                  />
                  {errors.maxDrawdownPercent && <p className="mt-1 text-xs text-loss">{errors.maxDrawdownPercent}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-white">
                    Min Required Trades
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="25"
                    step="1"
                    value={form.minTradesRequired}
                    onChange={(e) => setForm({ ...form, minTradesRequired: Number(e.target.value) })}
                    className="mono mt-1.5 w-full rounded-lg border border-white/20 bg-void px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
                  />
                  {errors.minTradesRequired && <p className="mt-1 text-xs text-loss">{errors.minTradesRequired}</p>}
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Reward Tier & Review */}
          {step === 3 && (
            <div className="mt-6 space-y-5">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-white">
                  Select Reward XP Tier
                </label>
                <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {ALLOWED_XP_REWARDS.map((tier) => {
                    const isSelected = form.xpReward === tier
                    return (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => setForm({ ...form, xpReward: tier })}
                        className={`rounded-xl border p-3 text-center transition-all ${
                          isSelected
                            ? 'border-gain bg-gain/10 text-gain shadow-[0_0_15px_rgba(34,197,94,0.2)]'
                            : 'border-white/10 bg-night-950/70 text-ink-muted hover:border-white/30'
                        }`}
                      >
                        <span className="mono display text-lg font-bold">+{tier}</span>
                        <p className="mono text-[10px] uppercase mt-0.5">XP Reward</p>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* Review Card */}
              <div className="rounded-xl border border-cyan-400/20 bg-gradient-to-r from-void via-night-950/80 to-void p-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="mono text-[10px] uppercase tracking-wider text-cyan-300">
                    Configuration Review
                  </span>
                  <Badge tone="cyan">{form.category.toUpperCase()}</Badge>
                </div>

                <h3 className="display mt-2 text-base font-bold uppercase text-white">
                  {form.title}
                </h3>
                <p className="mt-1 text-xs text-ink-2 leading-relaxed">
                  {form.description}
                </p>

                <div className="mt-3 grid grid-cols-2 gap-2 text-[11px] mono text-ink-muted sm:grid-cols-4">
                  <div>Bankroll: <strong className="text-white">${form.startingBankroll.toLocaleString()}</strong></div>
                  <div>Duration: <strong className="text-white">{form.durationMinutes} Min</strong></div>
                  <div>Target: <strong className="text-gain">+{form.targetProfitPercent}%</strong></div>
                  <div>Max Drawdown: <strong className="text-loss">{form.maxDrawdownPercent}%</strong></div>
                </div>
              </div>
            </div>
          )}

          {/* Stepper Navigation Buttons */}
          <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-4">
            {step > 1 ? (
              <Button variant="secondary" size="md" onClick={() => setStep((s) => (s - 1) as 1 | 2)} className="text-xs">
                Previous Step
              </Button>
            ) : (
              <Button variant="ghost" size="md" onClick={onClose} className="text-xs">
                Cancel
              </Button>
            )}

            {step < 3 ? (
              <Button variant="primary" size="md" onClick={handleNext} className="text-xs">
                <span>Continue</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            ) : (
              <Button variant="primary" size="md" onClick={handlePublish} className="text-xs">
                <Sparkles className="h-3.5 w-3.5" />
                Publish Challenge
              </Button>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
