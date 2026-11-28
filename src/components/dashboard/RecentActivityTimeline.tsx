import { useState } from 'react'
import { Activity, Award, CheckCircle2, Clock, Filter, Sparkles, Swords } from 'lucide-react'
import { toast } from 'sonner'
import { Badge } from '@/components/ui/Badge'
import { DEMO_ACTIVITIES, type ActivityItem } from '@/data/dashboard'

const TYPE_ICONS = {
  challenge: CheckCircle2,
  xp: Sparkles,
  achievement: Award,
  arena: Swords,
}

export function RecentActivityTimeline() {
  const [filter, setFilter] = useState<'all' | 'challenge' | 'xp' | 'achievement' | 'arena'>('all')

  const filtered = filter === 'all'
    ? DEMO_ACTIVITIES
    : DEMO_ACTIVITIES.filter((a) => a.type === filter)

  const handleItemClick = (act: ActivityItem) => {
    toast(`Activity Log: ${act.title}`, {
      description: `${act.description} (${act.time})`,
    })
  }

  return (
    <div className="holo relative overflow-hidden rounded-xl border border-white/10 p-5 sm:p-6 shadow-card">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-cyan-300" />
            <h2 className="display text-lg font-bold uppercase tracking-wider text-white">
              Recent Activity Timeline
            </h2>
            <Badge tone="cyan">Demo Feed</Badge>
          </div>
          <p className="mt-1 text-xs text-ink-2">
            Chronological log of simulated transactions, challenge outcomes, and rank XP awards.
          </p>
        </div>

        {/* Filter controls */}
        <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-night-950 p-1 text-[11px]">
          <Filter className="h-3.5 w-3.5 ml-1.5 text-ink-muted" />
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-2 py-1 rounded font-medium transition-colors ${
              filter === 'all'
                ? 'bg-brand/20 text-cyan-200'
                : 'text-ink-muted hover:text-white'
            }`}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => setFilter('challenge')}
            className={`px-2 py-1 rounded font-medium transition-colors ${
              filter === 'challenge'
                ? 'bg-brand/20 text-cyan-200'
                : 'text-ink-muted hover:text-white'
            }`}
          >
            Missions
          </button>
          <button
            type="button"
            onClick={() => setFilter('achievement')}
            className={`px-2 py-1 rounded font-medium transition-colors ${
              filter === 'achievement'
                ? 'bg-brand/20 text-cyan-200'
                : 'text-ink-muted hover:text-white'
            }`}
          >
            Badges
          </button>
          <button
            type="button"
            onClick={() => setFilter('arena')}
            className={`px-2 py-1 rounded font-medium transition-colors ${
              filter === 'arena'
                ? 'bg-brand/20 text-cyan-200'
                : 'text-ink-muted hover:text-white'
            }`}
          >
            Arena
          </button>
        </div>
      </div>

      {/* Timeline List */}
      <div className="relative mt-6 space-y-4 before:absolute before:bottom-2 before:left-[19px] before:top-2 before:w-px before:bg-gradient-to-b before:from-cyan-400/50 before:via-brand/30 before:to-transparent">
        {filtered.map((item) => {
          const Icon = TYPE_ICONS[item.type] || Activity
          return (
            <div
              key={item.id}
              onClick={() => handleItemClick(item)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleItemClick(item)}
              className="group relative flex items-start gap-4 rounded-lg p-2.5 transition-all hover:bg-white/[0.03] cursor-pointer"
            >
              {/* Timeline Node Dot */}
              <div className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-night-950 text-cyan-300 shadow-md transition-all group-hover:border-cyan-300/50 group-hover:scale-105">
                <Icon className="h-5 w-5" />
              </div>

              {/* Activity Details */}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h3 className="display text-sm font-semibold uppercase text-white group-hover:text-cyan-200 transition-colors">
                      {item.title}
                    </h3>
                    <Badge tone={item.tone} className="text-[9px] py-0 px-1.5">
                      {item.badge}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-1.5 text-[11px] mono text-ink-muted">
                    <Clock className="h-3 w-3" />
                    <span>{item.time}</span>
                  </div>
                </div>

                <p className="mt-1 text-xs text-ink-2 leading-relaxed">
                  {item.description}
                </p>

                {item.xpGained !== null && (
                  <div className="mt-1.5 flex items-center gap-1 mono text-[11px] font-semibold text-gain">
                    <Sparkles className="h-3 w-3" />
                    +{item.xpGained} XP awarded to DemoStrategist
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-4 border-t border-white/5 pt-3 text-center">
        <span className="mono text-[10px] uppercase tracking-widest text-ink-muted">
          All logged events represent simulated game progression // Demo Session
        </span>
      </div>
    </div>
  )
}
