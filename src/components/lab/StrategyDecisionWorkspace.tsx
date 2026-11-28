import { useState } from 'react'
import { Compass, Sparkles, Target } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import type { StrategyDecisionScenario, StrategyMission } from '@/lib/lab/types'

interface StrategyDecisionWorkspaceProps {
  mission: StrategyMission
  onEvaluate: (selectedOptionId: string) => void
  onCancel: () => void
}

export function StrategyDecisionWorkspace({
  mission,
  onEvaluate,
  onCancel,
}: StrategyDecisionWorkspaceProps) {
  const scenario = mission.decisionData as StrategyDecisionScenario
  const [selectedOptionId, setSelectedOptionId] = useState<string>('')

  const handleSubmit = () => {
    if (!selectedOptionId) return
    onEvaluate(selectedOptionId)
  }

  return (
    <div className="space-y-6">
      {/* 1. Decision Briefing Banner */}
      <div className="holo rounded-xl border border-cyan-400/20 bg-gradient-to-r from-void via-night-950/70 to-void p-5 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Compass className="h-5 w-5 text-cyan-300" />
            <h2 className="display text-lg font-bold uppercase tracking-wider text-white">
              Strategic Decision: {mission.title}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <Badge tone="cyan">{mission.difficulty}</Badge>
            <span className="mono text-xs font-bold text-gain">+{mission.xpReward} XP Reward</span>
          </div>
        </div>

        <p className="mt-3 text-xs text-ink-2 leading-relaxed sm:text-sm">
          {scenario.context}
        </p>

        {scenario.portfolioContext && (
          <div className="mt-4 flex flex-wrap items-center gap-4 rounded-lg border border-white/10 bg-void/50 p-3 mono text-xs">
            <div>
              <span className="text-ink-muted">Portfolio Capital: </span>
              <strong className="text-white">${scenario.portfolioContext.totalValue.toLocaleString()}</strong>
            </div>
            <div>
              <span className="text-ink-muted">Current Mandate: </span>
              <strong className="text-cyan-300">{scenario.portfolioContext.currentStrategy}</strong>
            </div>
            <div>
              <span className="text-ink-muted">Risk Profile: </span>
              <strong className="text-amber-300">{scenario.portfolioContext.riskTolerance}</strong>
            </div>
          </div>
        )}
      </div>

      {/* 2. The Strategic Dilemma */}
      <div className="rounded-xl border border-violet-400/30 bg-violet-500/5 p-4 sm:p-5">
        <div className="flex items-center gap-2 text-violet-300">
          <Target className="h-4 w-4" />
          <h3 className="display text-sm font-bold uppercase tracking-wider">
            The Strategic Dilemma
          </h3>
        </div>
        <p className="mt-2 text-sm text-white font-medium leading-relaxed">
          {scenario.dilemma}
        </p>
      </div>

      {/* 3. Candidate Strategic Allocations */}
      <div className="space-y-4">
        <h4 className="display text-sm font-bold uppercase text-white">
          Evaluate Strategic Alternatives
        </h4>

        <div className="space-y-3.5">
          {scenario.options.map((opt) => {
            const isSelected = selectedOptionId === opt.id

            return (
              <div
                key={opt.id}
                onClick={() => setSelectedOptionId(opt.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelectedOptionId(opt.id)}
                className={`cursor-pointer rounded-xl border p-4 text-left transition-all ${
                  isSelected
                    ? 'border-cyan-400 bg-cyan-400/10 shadow-[0_0_20px_rgba(56,189,248,0.2)]'
                    : 'border-white/10 bg-night-950/70 hover:border-white/30'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="display text-sm font-bold text-white">
                    {opt.title}
                  </span>

                  <div
                    className={`h-4 w-4 rounded-full border flex items-center justify-center ${
                      isSelected ? 'border-cyan-400 bg-cyan-400' : 'border-white/30'
                    }`}
                  >
                    {isSelected && <div className="h-1.5 w-1.5 rounded-full bg-night-950" />}
                  </div>
                </div>

                <p className="mt-2 text-xs text-ink-2 leading-relaxed">
                  {opt.summary}
                </p>

                <div className="mt-2.5 rounded-lg border border-white/5 bg-void/50 p-2.5 text-[11px] mono">
                  <span className="text-amber-300 font-semibold">Risk / Opportunity Trade-off: </span>
                  <span className="text-ink-muted">{opt.tradeOff}</span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* 4. Action Bar */}
      <div className="sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/15 bg-void/90 p-4 backdrop-blur-xl shadow-card">
        <Button variant="secondary" size="md" onClick={onCancel} className="text-xs">
          Back to Missions
        </Button>

        <Button
          variant="primary"
          size="md"
          className="text-xs"
          onClick={handleSubmit}
          disabled={!selectedOptionId}
        >
          <Sparkles className="h-3.5 w-3.5" />
          Commit Strategic Decision
        </Button>
      </div>
    </div>
  )
}
