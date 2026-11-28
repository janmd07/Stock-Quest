import type { ComponentType } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { ArenaVisual } from '@/components/modes/ArenaVisual'
import { BuilderVisual } from '@/components/modes/BuilderVisual'
import { LabVisual } from '@/components/modes/LabVisual'
import { Reveal } from '@/components/ui/Reveal'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { GAME_MODES, type GameMode, type ModeTheme } from '@/data/landing'
import { comingSoon } from '@/lib/comingSoon'
import { cn } from '@/lib/cn'

const VISUALS: Record<GameMode['id'], ComponentType> = {
  builder: BuilderVisual,
  arena: ArenaVisual,
  lab: LabVisual,
}

const THEMES: Record<ModeTheme, { text: string; bg: string; ring: string; bullet: string; frame: string }> = {
  blue: {
    text: 'text-brand-soft',
    bg: 'bg-[radial-gradient(ellipse_60%_70%_at_20%_50%,rgba(47,107,255,0.22),transparent_70%)]',
    ring: 'group-hover/scene:shadow-[0_0_90px_-10px_rgba(47,107,255,0.7)]',
    bullet: 'bg-brand-soft shadow-[0_0_8px_#6c9bff]',
    frame: 'border-brand/40',
  },
  violet: {
    text: 'text-violet-300',
    bg: 'bg-[radial-gradient(ellipse_60%_70%_at_80%_50%,rgba(139,92,246,0.24),transparent_70%)]',
    ring: 'group-hover/scene:shadow-[0_0_90px_-10px_rgba(139,92,246,0.75)]',
    bullet: 'bg-violet-300 shadow-[0_0_8px_#c4b5fd]',
    frame: 'border-violet-400/40',
  },
  cyan: {
    text: 'text-cyan-300',
    bg: 'bg-[radial-gradient(ellipse_60%_70%_at_20%_50%,rgba(34,211,238,0.18),transparent_70%)]',
    ring: 'group-hover/scene:shadow-[0_0_90px_-10px_rgba(34,211,238,0.6)]',
    bullet: 'bg-cyan-300 shadow-[0_0_8px_#67e8f9]',
    frame: 'border-cyan-300/40',
  },
}

function Scene({
  mode,
  flip,
  onSelectMode,
}: {
  mode: GameMode
  flip: boolean
  onSelectMode?: (modeId: string) => void
}) {
  const t = THEMES[mode.theme]
  const Visual = VISUALS[mode.id]
  const Icon = mode.icon
  return (
    <article
      aria-labelledby={`mode-${mode.id}`}
      className="group/scene relative overflow-hidden border-t border-white/[0.07] py-20 sm:py-28"
    >
      <div aria-hidden="true" className={cn('absolute inset-0', t.bg)} />
      <span
        aria-hidden="true"
        className={cn(
          'display text-outline pointer-events-none absolute top-6 select-none text-[clamp(8rem,26vw,22rem)] font-bold leading-none opacity-60',
          flip ? 'left-2 sm:left-8' : 'right-2 sm:right-8',
        )}
      >
        {mode.index}
      </span>

      <div
        className={cn(
          'relative mx-auto grid max-w-page items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:gap-20',
        )}
      >
        <Reveal x={flip ? 40 : -40} className={cn(flip && 'lg:order-2')}>
          <p className={cn('mono flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.28em]', t.text)}>
            <Icon className="h-4 w-4" aria-hidden="true" />
            {mode.index} / {mode.kicker}
          </p>
          <h3 id={`mode-${mode.id}`} className="display mt-5 text-balance text-4xl font-bold uppercase leading-[0.96] text-white sm:text-6xl">
            {mode.title}
          </h3>
          <p className="mt-6 max-w-lg text-pretty text-lg leading-relaxed text-ink-2">{mode.description}</p>
          <ul className="mt-8 space-y-3.5">
            {mode.points.map((p) => (
              <li key={p} className="flex items-start gap-3.5 text-[15px] text-ink-2/90">
                <span aria-hidden="true" className={cn('mt-2 h-1.5 w-1.5 shrink-0 rotate-45', t.bullet)} />
                {p}
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => (onSelectMode ? onSelectMode(mode.id) : comingSoon(mode.title))}
            className={cn(
              'group/cta mt-10 inline-flex min-h-11 items-center gap-2 border-b pb-1 font-display text-[13px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:text-cyan-200',
              t.frame,
            )}
          >
            {onSelectMode ? 'Explore in Dashboard' : 'Coming soon'}
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover/cta:-translate-y-0.5 group-hover/cta:translate-x-0.5" aria-hidden="true" />
          </button>
        </Reveal>

        <Reveal delay={0.12} x={flip ? -40 : 40} className={cn(flip && 'lg:order-1')}>
          <div className="group/visual [perspective:1200px]">
            <div
              className={cn(
                'holo scanlines relative aspect-[440/340] overflow-hidden rounded-lg p-3 transition-all duration-700 ease-out sm:p-5',
                'group-hover/visual:-translate-y-1.5 group-hover/visual:[transform:rotateX(2deg)_rotateY(-3deg)_translateY(-6px)]',
                t.ring,
              )}
            >
              {/* HUD corner brackets */}
              {['left-2 top-2 border-l border-t', 'right-2 top-2 border-r border-t', 'left-2 bottom-2 border-b border-l', 'right-2 bottom-2 border-b border-r'].map((c) => (
                <span key={c} aria-hidden="true" className={cn('absolute h-4 w-4', c, t.frame)} />
              ))}
              <Visual />
            </div>
          </div>
          <p className="mono mt-4 text-center text-[10px] uppercase tracking-[0.2em] text-ink-muted">Illustration // sample data</p>
        </Reveal>
      </div>
    </article>
  )
}

export function GameModes({ onSelectMode }: { onSelectMode?: (modeId: string) => void } = {}) {
  return (
    <section id="game-modes" aria-labelledby="modes-title" className="relative bg-void pt-24 sm:pt-32">
      <div className="mx-auto max-w-page px-4 pb-16 sm:px-6 sm:pb-20">
        <Reveal>
          <SectionHeading
            id="modes-title"
            eyebrow="Game Modes"
            title={
              <>
                Three worlds. <span className="text-gradient">One market.</span>
              </>
            }
            description="Each mode trains a different instinct, from constructing balanced portfolios to competing under pressure."
          />
        </Reveal>
      </div>
      {GAME_MODES.map((m, i) => (
        <Scene key={m.id} mode={m} flip={i % 2 === 1} onSelectMode={onSelectMode} />
      ))}
    </section>
  )
}
