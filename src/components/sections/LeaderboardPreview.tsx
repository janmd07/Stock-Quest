import { ArrowDownRight, ArrowUpRight, Crown, Minus } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { SAMPLE_PLAYERS, type SamplePlayer } from '@/data/landing'
import { cn } from '@/lib/cn'

const PODIUM = [
  { player: SAMPLE_PLAYERS[1], h: 'h-32 sm:h-44', glow: '#6c9bff', text: 'text-brand-soft' },
  { player: SAMPLE_PLAYERS[0], h: 'h-44 sm:h-60', glow: '#c4b5fd', text: 'text-violet-300' },
  { player: SAMPLE_PLAYERS[2], h: 'h-24 sm:h-36', glow: '#67e8f9', text: 'text-cyan-300' },
]

function Trend({ change }: { change: number }) {
  if (change === 0) return <Minus className="h-4 w-4 text-ink-muted" aria-label="No change" />
  const up = change > 0
  const Icon = up ? ArrowUpRight : ArrowDownRight
  return (
    <span className={cn('mono num inline-flex items-center text-xs', up ? 'text-gain' : 'text-loss')}>
      <Icon className="h-4 w-4" aria-hidden="true" />
      <span className="sr-only">{up ? 'Up' : 'Down'}</span>
      {Math.abs(change)}
    </span>
  )
}

function PodiumColumn({ p, h, glow, text }: { p: SamplePlayer; h: string; glow: string; text: string }) {
  return (
    <li className="flex min-w-0 flex-1 flex-col items-center justify-end">
      {p.rank === 1 && <Crown className="mb-2 h-6 w-6 text-violet-300" aria-hidden="true" style={{ filter: 'drop-shadow(0 0 8px #a78bfa)' }} />}
      <p className="display w-full text-balance px-1 text-center text-sm font-bold uppercase leading-tight text-white sm:text-lg">{p.name}</p>
      <p className="mono num mt-1 text-[10px] uppercase tracking-[0.14em] text-ink-muted sm:text-xs">Lv {p.level}</p>
      <div
        className={cn('relative mt-4 w-full overflow-hidden rounded-t-md border border-b-0 transition-all duration-500 hover:brightness-125', h)}
        style={{
          borderColor: `${glow}66`,
          background: `linear-gradient(180deg, ${glow}38, ${glow}08 70%, transparent)`,
          boxShadow: `0 -20px 50px -20px ${glow}`,
        }}
      >
        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px" style={{ background: glow, boxShadow: `0 0 14px 2px ${glow}` }} />
        <div className="flex h-full flex-col items-center justify-start pt-3 sm:pt-5">
          <span className={cn('display text-4xl font-bold leading-none sm:text-6xl', text)}>{p.rank}</span>
          <span className="display num mt-2 text-sm font-bold text-white sm:text-xl">{p.xp.toLocaleString('en-US')}</span>
          <span className="mono text-[9px] uppercase tracking-[0.2em] text-ink-muted">XP</span>
        </div>
      </div>
    </li>
  )
}

export function LeaderboardPreview() {
  const rest = SAMPLE_PLAYERS.slice(3)
  return (
    <section id="leaderboard" aria-labelledby="lb-title" className="relative overflow-hidden border-t border-white/[0.07] py-24 sm:py-32">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_50%_70%,rgba(139,92,246,0.2),transparent_70%)]"
      />
      <div className="relative mx-auto max-w-page px-4 sm:px-6">
        <Reveal>
          <SectionHeading
            id="lb-title"
            eyebrow="Leaderboard"
            title={
              <>
                Climb the <span className="text-gradient">ranks</span>
              </>
            }
            description="A preview of how rankings will look. Every name and score below is sample data, not a real player or result."
          />
        </Reveal>

        <Reveal delay={0.1}>
          <div className="mx-auto mt-14 max-w-3xl">
            <div className="mb-8 flex justify-center">
              <Badge tone="amber">Sample data // Not real players</Badge>
            </div>
            <ol className="flex items-end gap-2 sm:gap-4" aria-label="Sample top three players">
              {PODIUM.map((c) => (
                <PodiumColumn key={c.player.rank} p={c.player} h={c.h} glow={c.glow} text={c.text} />
              ))}
            </ol>

            <ol start={4} className="border-t border-white/15" aria-label="Sample ranks four and five">
              {rest.map((p) => (
                <li key={p.rank} className="flex items-center gap-4 border-b border-white/[0.07] px-2 py-4 transition-colors hover:bg-white/[0.03] sm:px-5">
                  <span className="display num w-8 text-xl font-bold text-ink-muted">{p.rank}</span>
                  <span className="min-w-0 flex-1">
                    <span className="display block truncate text-base font-bold uppercase text-white">{p.name}</span>
                    <span className="mono num text-[10px] uppercase tracking-[0.14em] text-ink-muted">Level {p.level}</span>
                  </span>
                  <span className="text-right">
                    <span className="display num block text-lg font-bold text-white">{p.xp.toLocaleString('en-US')}</span>
                    <span className="mono text-[9px] uppercase tracking-[0.2em] text-ink-muted">XP</span>
                  </span>
                  <span className="flex w-8 justify-end">
                    <Trend change={p.change} />
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
