import { AnimatePresence, motion } from 'framer-motion'
import { Flame, FlaskConical, Lock, Search, ShieldAlert, Trophy, X } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import type { LabAchievement } from '@/lib/lab/types'

const ACH_ICONS = {
  FlaskConical,
  ShieldAlert,
  Search,
  Flame,
  Trophy,
}

interface LabAchievementsModalProps {
  isOpen: boolean
  achievements: LabAchievement[]
  onClose: () => void
}

export function LabAchievementsModal({
  isOpen,
  achievements,
  onClose,
}: LabAchievementsModalProps) {
  if (!isOpen) return null

  const unlockedCount = achievements.filter((a) => a.unlocked).length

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
          className="holo relative z-10 w-full max-w-xl max-h-[85vh] overflow-y-auto rounded-2xl border border-amber-400/30 p-6 sm:p-8 shadow-[0_0_60px_rgba(245,158,11,0.25)]"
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

          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-300" />
            <h2 className="display text-xl font-bold uppercase text-white sm:text-2xl">
              Strategy Lab Honors
            </h2>
            <Badge tone="amber">
              {unlockedCount}/{achievements.length} Unlocked
            </Badge>
          </div>

          <p className="mt-2 text-xs text-ink-2 leading-relaxed">
            Specialized honors recognizing mastery in portfolio reconstruction, forensic risk
            detection, and crisis capital preservation.
          </p>

          {/* Achievement List */}
          <div className="mt-5 space-y-3">
            {achievements.map((ach) => {
              const Icon = ACH_ICONS[ach.iconName as keyof typeof ACH_ICONS] || Trophy
              return (
                <div
                  key={ach.id}
                  className={`flex items-start gap-3.5 rounded-xl border p-4 transition-all ${
                    ach.unlocked
                      ? 'border-gain/40 bg-gain/5'
                      : 'border-white/10 bg-night-950/70'
                  }`}
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${
                      ach.unlocked
                        ? 'border-gain/40 bg-gain/10 text-gain'
                        : 'border-white/10 bg-white/5 text-ink-muted'
                    }`}
                  >
                    {ach.unlocked ? <Icon className="h-5 w-5" /> : <Lock className="h-4 w-4" />}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="display text-sm font-bold uppercase text-white truncate">
                        {ach.title}
                      </span>
                      <span className="mono text-xs font-bold text-gain shrink-0">
                        +{ach.xpReward} XP
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-ink-2 leading-relaxed">
                      {ach.description}
                    </p>

                    <div className="mt-2.5 flex items-center justify-between gap-3 text-[10px] mono text-ink-muted">
                      <span>{ach.unlocked ? (ach.unlockedAt || 'Unlocked') : 'In Progress'}</span>
                      <span>{ach.progress}%</span>
                    </div>

                    <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className={`h-full transition-all duration-300 ${ach.unlocked ? 'bg-gain' : 'bg-cyan-400'}`}
                        style={{ width: `${ach.progress}%` }}
                      />
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="mt-6 border-t border-white/5 pt-4 flex justify-end">
            <Button variant="secondary" size="md" onClick={onClose} className="text-xs">
              Close Honors
            </Button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
