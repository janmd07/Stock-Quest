import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { cn } from '@/lib/cn'
import { SAMPLE_HOLDINGS } from '@/data/landing'
import { AllocationDonut, SEGMENT_COLORS } from './AllocationDonut'
import { PerformanceChart } from './PerformanceChart'

function Change({ value }: { value: number }) {
  const up = value >= 0
  const Icon = up ? ArrowUpRight : ArrowDownRight
  return (
    <span className={cn('mono num inline-flex items-center gap-0.5 text-[11px] font-medium', up ? 'text-gain' : 'text-loss')}>
      <Icon className="h-3 w-3" aria-hidden="true" />
      {up ? '+' : ''}
      {value.toFixed(1)}%
    </span>
  )
}

function XpRing() {
  const r = 30
  const c = 2 * Math.PI * r
  return (
    <svg viewBox="0 0 80 80" className="h-16 w-16 shrink-0 -rotate-90" role="img" aria-label="Sample level progress, 78 percent">
      <circle cx="40" cy="40" r={r} fill="none" stroke="rgba(165,243,252,0.12)" strokeWidth="5" />
      <circle
        cx="40"
        cy="40"
        r={r}
        fill="none"
        stroke="url(#xp-grad)"
        strokeWidth="5"
        strokeLinecap="round"
        strokeDasharray={`${c * 0.78} ${c}`}
        style={{ filter: 'drop-shadow(0 0 5px rgba(139,92,246,0.9))' }}
      />
      <defs>
        <linearGradient id="xp-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8b5cf6" />
          <stop offset="1" stopColor="#a5f3fc" />
        </linearGradient>
      </defs>
    </svg>
  )
}

export function HeroDashboard() {
  return (
    <div className="mx-auto w-full max-w-[520px] [perspective:1400px] lg:mb-24">
      <div className="relative space-y-3 lg:space-y-0 lg:[transform:rotateY(-11deg)_rotateX(3deg)] lg:[transform-style:preserve-3d]">
        {/* main panel */}
        <section className="holo scanlines relative overflow-hidden rounded-lg p-5" aria-label="Sample portfolio overview">
          <div className="flex items-center justify-between">
            <span className="mono flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-cyan-200">
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 animate-pulse-dot" aria-hidden="true" />
              Portfolio // Virtual
            </span>
            <Badge tone="amber">Sample data</Badge>
          </div>
          <p className="mt-5 text-[11px] uppercase tracking-[0.16em] text-ink-muted">Virtual balance</p>
          <div className="mt-1 flex flex-wrap items-baseline gap-x-3">
            <p className="display num text-4xl font-bold text-white sm:text-5xl">$128,420</p>
            <Change value={12.4} />
          </div>
          <div className="mt-4 h-28 sm:h-32">
            <PerformanceChart />
          </div>
          <div aria-hidden="true" className="animate-sweep pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-cyan-200/10 to-transparent" />
        </section>

        {/* allocation panel */}
        <section
          className="holo relative rounded-lg p-4 lg:absolute lg:-bottom-24 lg:-left-12 lg:w-[290px] lg:[transform:translateZ(60px)]"
          aria-label="Sample sector allocation"
        >
          <div className="flex items-center gap-4">
            <div className="relative h-24 w-24 shrink-0">
              <AllocationDonut />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="display num text-lg font-bold text-white">5</span>
                <span className="mono text-[8px] uppercase tracking-[0.16em] text-ink-muted">Sectors</span>
              </div>
            </div>
            <ul className="min-w-0 flex-1 space-y-1.5" aria-label="Sample holdings">
              {SAMPLE_HOLDINGS.slice(0, 4).map((h, i) => (
                <li key={h.symbol} className="flex items-center gap-2 text-xs">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: SEGMENT_COLORS[i], boxShadow: `0 0 6px ${SEGMENT_COLORS[i]}` }} aria-hidden="true" />
                  <span className="mono min-w-0 flex-1 truncate text-ink-2">{h.symbol}</span>
                  <span className="num text-ink-2">{h.weight}%</span>
                  <Change value={h.change} />
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* player level panel */}
        <section
          className="holo relative flex items-center gap-4 rounded-lg p-4 lg:absolute lg:-right-8 lg:-top-9 lg:w-[250px] lg:[transform:translateZ(90px)]"
          aria-label="Sample player level"
        >
          <XpRing />
          <div className="min-w-0">
            <p className="mono text-[10px] uppercase tracking-[0.2em] text-violet-300">Level 7</p>
            <p className="display text-lg font-bold uppercase leading-tight text-white">Strategist</p>
            <p className="num mt-0.5 text-[11px] text-ink-muted">2,340 / 3,000 XP</p>
          </div>
        </section>
      </div>
    </div>
  )
}
