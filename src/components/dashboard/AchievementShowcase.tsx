import { useState } from 'react'
import { motion } from 'framer-motion'
import { Check, Compass, Layers, Lock, ShieldCheck, Sparkles, Swords, Trophy } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/Badge'
import { DEMO_ACHIEVEMENTS, type AchievementItem } from '@/data/dashboard'

const ICONS = {
  Layers,
  ShieldCheck,
  Compass,
  Swords,
  Trophy,
}

export function AchievementShowcase() {
  const [selectedAchievement, setSelectedAchievement] = useState<AchievementItem | null>(null)

  const handleInspect = (ach: AchievementItem) => {
    setSelectedAchievement(ach)
    if (ach.unlocked) {
      toast.success(`Achievement Unlocked: ${ach.title}`, {
        description: `${ach.description} (+${ach.xpReward} XP earned)`,
      })
    } else {
      toast.info(`Locked Achievement: ${ach.title}`, {
        description: `Progress: ${ach.currentCount ?? ach.progress}/${ach.targetCount ?? 100}. Reward on unlock: +${ach.xpReward} XP.`,
      })
    }
  }

  return (
    <div className="holo relative overflow-hidden rounded-xl border border-white/10 p-5 sm:p-6 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-300" />
            <h2 className="display text-lg font-bold uppercase tracking-wider text-white">
              Achievement Showcase
            </h2>
            <Badge tone="violet">Progressive Badges</Badge>
          </div>
          <p className="mt-1 text-xs text-ink-2">
            Earn strategic honors and level up your mastery through simulated trading milestones.
          </p>
        </div>

        <div className="mono text-xs text-ink-muted">
          <span className="font-bold text-white">3</span> of <span className="font-bold text-white">4</span> Unlocked (Demo)
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {DEMO_ACHIEVEMENTS.map((ach) => {
          const Icon = ICONS[ach.iconName] || Trophy
          const isSelected = selectedAchievement?.id === ach.id

          return (
            <motion.div
              key={ach.id}
              whileHover={{ scale: 1.02, y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleInspect(ach)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleInspect(ach)}
              aria-label={`${ach.title} achievement, ${ach.unlocked ? 'Unlocked' : 'Locked'}`}
              className={`group relative flex flex-col justify-between rounded-xl border p-4 text-left transition-all cursor-pointer select-none ${
                ach.unlocked
                  ? 'border-cyan-400/30 bg-gradient-to-b from-cyan-950/20 to-night-900/60 hover:border-cyan-300/60 shadow-[0_0_20px_rgba(34,211,238,0.1)]'
                  : 'border-white/10 bg-void/40 opacity-70 hover:opacity-100 hover:border-white/20'
              } ${isSelected ? 'ring-1 ring-cyan-300' : ''}`}
            >
              {/* Top Row: Icon & Status Badge */}
              <div className="flex items-start justify-between">
                <div
                  className={`relative flex h-12 w-12 items-center justify-center rounded-xl border ${
                    ach.unlocked
                      ? 'border-cyan-400/40 bg-gradient-to-tr from-brand-deep to-cyan-500/30 text-cyan-200 shadow-[0_0_15px_rgba(56,189,248,0.3)]'
                      : 'border-white/10 bg-night-950 text-ink-muted'
                  }`}
                >
                  <Icon className="h-6 w-6" />
                  {ach.unlocked ? (
                    <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-gain text-void">
                      <Check className="h-2.5 w-2.5 stroke-[3]" />
                    </span>
                  ) : (
                    <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-night-800 text-ink-muted border border-white/20">
                      <Lock className="h-2.5 w-2.5" />
                    </span>
                  )}
                </div>

                <Badge tone={ach.unlocked ? 'cyan' : 'neutral'} className="text-[9px]">
                  {ach.category}
                </Badge>
              </div>

              {/* Title & Description */}
              <div className="mt-4">
                <h3 className="display text-base font-bold uppercase text-white group-hover:text-cyan-200 transition-colors">
                  {ach.title}
                </h3>
                <p className="mt-1 text-xs text-ink-2 line-clamp-2 leading-relaxed">
                  {ach.description}
                </p>
              </div>

              {/* Bottom Row: XP & Progression */}
              <div className="mt-4 border-t border-white/5 pt-3">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="mono flex items-center gap-1 font-semibold text-cyan-300">
                    <Sparkles className="h-3 w-3" />
                    +{ach.xpReward} XP
                  </span>

                  {ach.unlocked ? (
                    <span className="mono text-[10px] text-gain">Unlocked</span>
                  ) : (
                    <span className="mono text-[10px] text-ink-muted">
                      {ach.currentCount}/{ach.targetCount}
                    </span>
                  )}
                </div>

                {/* Progress bar for locked state */}
                {!ach.unlocked && (
                  <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-night-900 border border-white/10">
                    <div
                      className="h-full rounded-full bg-violet-400"
                      style={{ width: `${ach.progress}%` }}
                    />
                  </div>
                )}
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
