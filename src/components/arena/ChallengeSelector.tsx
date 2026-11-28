import { Sparkles, Swords } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { ARENA_CHALLENGES } from '@/lib/arena/challenges'
import type { ChallengeDefinition } from '@/lib/arena/types'

interface ChallengeSelectorProps {
  onStartChallenge: (challenge: ChallengeDefinition) => void
}

export function ChallengeSelector({ onStartChallenge }: ChallengeSelectorProps) {
  return (
    <div className="holo rounded-xl border border-white/10 p-4 sm:p-5 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <Swords className="h-4 w-4 text-violet-400" />
            <h3 className="display text-base font-bold uppercase tracking-wider text-white">
              Tactical Trading Challenges
            </h3>
          </div>
          <p className="mt-0.5 text-xs text-ink-muted">
            Timed competitive market rounds with isolated bankrolls and strict risk rules.
          </p>
        </div>

        <Badge tone="violet">Isolated Bankrolls</Badge>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
        {ARENA_CHALLENGES.map((chal) => (
          <div
            key={chal.id}
            className="flex flex-col justify-between rounded-xl border border-white/10 bg-night-950/70 p-4 hover:border-cyan-300/40 transition-all hover:shadow-[0_0_20px_rgba(56,189,248,0.15)]"
          >
            <div>
              {/* Header */}
              <div className="flex items-center justify-between">
                <Badge tone={chal.difficulty === 'Novice' ? 'cyan' : chal.difficulty === 'Intermediate' ? 'blue' : 'violet'}>
                  {chal.difficulty}
                </Badge>
                <span className="mono flex items-center gap-1 text-xs font-bold text-gain">
                  <Sparkles className="h-3 w-3 text-cyan-300" />
                  +{chal.xpReward} XP
                </span>
              </div>

              <h4 className="display mt-3 text-base font-bold uppercase text-white">
                {chal.title}
              </h4>
              <p className="mono text-[10px] text-cyan-300 mt-0.5">{chal.subtitle}</p>

              <p className="mt-2 text-xs text-ink-2 leading-relaxed">
                {chal.description}
              </p>

              {/* Specs */}
              <div className="mt-4 space-y-1.5 rounded-lg border border-white/5 bg-void/50 p-2.5 text-[11px] mono text-ink-muted">
                <div className="flex items-center justify-between">
                  <span>Bankroll:</span>
                  <strong className="text-white">${chal.startingBankroll.toLocaleString()}</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span>Duration:</span>
                  <strong className="text-white">{chal.durationSeconds / 60} Minutes</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span>Target Return:</span>
                  <strong className="text-gain">+{chal.targetProfitPercent}%</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span>Max Drawdown:</span>
                  <strong className="text-loss">{chal.maxDrawdownPercent}%</strong>
                </div>
                <div className="flex items-center justify-between">
                  <span>Min Trades:</span>
                  <strong className="text-white">{chal.minTradesRequired} trades</strong>
                </div>
              </div>
            </div>

            {/* Launch CTA */}
            <div className="mt-5 border-t border-white/5 pt-3">
              <Button
                variant="secondary"
                size="md"
                onClick={() => onStartChallenge(chal)}
                className="w-full justify-center text-xs"
              >
                <span>Launch Challenge</span>
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
