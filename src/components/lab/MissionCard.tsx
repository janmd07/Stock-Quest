import { ArrowRight, CheckCircle2, Clock, Flame, FlaskConical, RotateCcw, Search, ShieldAlert, Sparkles, Swords } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import type { CompletedMissionRecord, StrategyMission } from '@/lib/lab/types'

const CATEGORY_META = {
  rescue: {
    label: 'Portfolio Rescue',
    icon: ShieldAlert,
    tone: 'cyan' as const,
  },
  detective: {
    label: 'Risk Detective',
    icon: Search,
    tone: 'blue' as const,
  },
  crisis: {
    label: 'Crisis Simulator',
    icon: Flame,
    tone: 'violet' as const,
  },
  decision: {
    label: 'Strategy Decision',
    icon: FlaskConical,
    tone: 'amber' as const,
  },
}

interface MissionCardProps {
  mission: StrategyMission
  completionRecord?: CompletedMissionRecord
  onSelectMission: (mission: StrategyMission) => void
}

export function MissionCard({ mission, completionRecord, onSelectMission }: MissionCardProps) {
  const cat = CATEGORY_META[mission.category]
  const Icon = cat.icon
  const isCompleted = Boolean(completionRecord)

  return (
    <div
      className={`group relative flex flex-col justify-between rounded-xl border p-5 transition-all duration-300 ${
        isCompleted
          ? 'border-gain/40 bg-gradient-to-b from-gain/5 via-night-950/70 to-night-950/90 shadow-[0_0_25px_rgba(34,197,94,0.1)]'
          : 'border-white/10 bg-night-950/70 hover:border-cyan-300/40 hover:shadow-[0_0_25px_rgba(56,189,248,0.15)] hover:-translate-y-1'
      }`}
    >
      <div>
        {/* Top Badges */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Badge tone={cat.tone}>
              <Icon className="h-3 w-3 mr-1 inline-block" />
              {cat.label}
            </Badge>
            <Badge
              tone={
                mission.difficulty === 'Beginner'
                  ? 'cyan'
                  : mission.difficulty === 'Intermediate'
                    ? 'blue'
                    : 'violet'
              }
            >
              {mission.difficulty}
            </Badge>
          </div>

          <div className="flex items-center gap-1.5">
            {isCompleted ? (
              <span className="mono flex items-center gap-1 text-xs font-bold text-gain">
                <CheckCircle2 className="h-3.5 w-3.5 text-gain" />
                {completionRecord?.score}/100 ({completionRecord?.tier})
              </span>
            ) : (
              <span className="mono flex items-center gap-1 text-xs font-bold text-gain">
                <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
                +{mission.xpReward} XP
              </span>
            )}
          </div>
        </div>

        {/* Title & Subtitle */}
        <h3 className="display mt-4 text-lg font-bold uppercase text-white group-hover:text-cyan-200 transition-colors">
          {mission.title}
        </h3>
        <p className="mono mt-0.5 text-[11px] text-cyan-300 uppercase tracking-wider">
          {mission.subtitle}
        </p>

        {/* Time estimate */}
        <div className="mt-2 flex items-center gap-1 text-[11px] mono text-ink-muted">
          <Clock className="h-3 w-3" />
          <span>~{mission.estimatedMinutes} Minutes // Single-attempt verification</span>
        </div>

        {/* Summary Description */}
        <p className="mt-3 text-xs text-ink-2 leading-relaxed line-clamp-3">
          {mission.description}
        </p>
      </div>

      {/* Bottom Action Footer */}
      <div className="mt-6 border-t border-white/5 pt-4">
        {isCompleted ? (
          <Button
            variant="secondary"
            size="md"
            className="w-full justify-between text-xs"
            onClick={() => onSelectMission(mission)}
          >
            <span className="flex items-center gap-1.5">
              <RotateCcw className="h-3.5 w-3.5 text-cyan-300" />
              Replay Mission
            </span>
            <span className="mono text-[10px] text-ink-muted">
              Replays: {completionRecord?.replaysCount}
            </span>
          </Button>
        ) : (
          <Button
            variant="primary"
            size="md"
            className="w-full justify-between text-xs"
            onClick={() => onSelectMission(mission)}
          >
            <span className="flex items-center gap-1.5">
              <Swords className="h-3.5 w-3.5" />
              Launch Mission
            </span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        )}
      </div>
    </div>
  )
}
