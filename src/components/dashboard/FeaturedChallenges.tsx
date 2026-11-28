import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Clock, Sparkles, Swords } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { DEMO_FEATURED_CHALLENGES, type FeaturedChallengeItem } from '@/data/dashboard'
import { ChallengeModal } from './ChallengeModal'

interface FeaturedChallengesProps {
  onNavigateToArena?: () => void
}

export function FeaturedChallenges({ onNavigateToArena }: FeaturedChallengesProps = {}) {
  const [selectedChallenge, setSelectedChallenge] = useState<FeaturedChallengeItem | null>(null)

  const handleOpenChallenge = (chal: FeaturedChallengeItem) => {
    setSelectedChallenge(chal)
  }

  const handleAcceptPractice = (chal: FeaturedChallengeItem) => {
    setSelectedChallenge(null)
    toast.success(`Registered for ${chal.title}`, {
      description: `Added to DemoStrategist's simulation queue. Full interactive execution is now active in Trading Arena!`,
    })
  }

  return (
    <div className="holo relative overflow-hidden rounded-xl border border-white/10 p-5 sm:p-6 shadow-card">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Swords className="h-5 w-5 text-violet-400" />
            <h2 className="display text-lg font-bold uppercase tracking-wider text-white">
              Featured Challenges
            </h2>
            <Badge tone="blue">Simulation Arena</Badge>
          </div>
          <p className="mt-1 text-xs text-ink-2">
            Curated strategic scenarios to test your asset allocation, timing, and risk defense.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="mono text-xs text-cyan-200">
            3 Challenges Active
          </div>
          {onNavigateToArena && (
            <Button
              size="md"
              variant="secondary"
              className="text-xs min-h-9 px-3.5"
              onClick={onNavigateToArena}
            >
              Open Trading Arena
              <ArrowRight className="h-3 w-3" />
            </Button>
          )}
        </div>
      </div>

      {/* Grid of 3 Challenges */}
      <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-3">
        {DEMO_FEATURED_CHALLENGES.map((chal) => (
          <motion.div
            key={chal.id}
            whileHover={{ y: -3 }}
            className="group relative flex flex-col justify-between rounded-xl border border-white/10 bg-night-950/70 p-5 transition-all hover:border-cyan-300/40 hover:shadow-[0_0_25px_rgba(56,189,248,0.15)]"
          >
            {/* Top row: Difficulty & XP */}
            <div>
              <div className="flex items-center justify-between">
                <Badge tone={chal.tone}>{chal.difficulty}</Badge>
                <span className="mono flex items-center gap-1 text-xs font-bold text-gain">
                  <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
                  +{chal.xpReward} XP
                </span>
              </div>

              {/* Title & Estimated Time */}
              <h3 className="display mt-4 text-lg font-bold uppercase text-white group-hover:text-cyan-200 transition-colors">
                {chal.title}
              </h3>

              <div className="mt-1 flex items-center gap-1.5 text-[11px] mono text-ink-muted">
                <Clock className="h-3 w-3" />
                <span>{chal.estimatedTime}</span>
              </div>

              {/* Description */}
              <p className="mt-3 text-xs text-ink-2 leading-relaxed">
                {chal.summary}
              </p>
            </div>

            {/* Bottom action */}
            <div className="mt-6 border-t border-white/5 pt-4">
              <Button
                variant="secondary"
                size="md"
                className="w-full justify-between"
                onClick={() => handleOpenChallenge(chal)}
              >
                <span>View Challenge</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Challenge Inspection Modal */}
      <ChallengeModal
        challenge={selectedChallenge}
        onClose={() => setSelectedChallenge(null)}
        onAcceptPractice={handleAcceptPractice}
        onLaunchArena={onNavigateToArena}
      />
    </div>
  )
}
