import { SAMPLE_HOLDINGS } from '@/data/landing'
import { cn } from '@/lib/cn'

// Illustrative sector codes only. Not live prices, not real securities.
const TICKS = [
  ...SAMPLE_HOLDINGS.map((h) => ({ code: h.symbol, change: h.change })),
  { code: 'UTIL', change: 0.3 },
  { code: 'MATL', change: -0.7 },
  { code: 'INDU', change: 1.2 },
  { code: 'REAL', change: -0.2 },
]

function Row({ hidden }: { hidden?: boolean }) {
  return (
    <ul className="flex shrink-0 items-center gap-10 pr-10" aria-hidden={hidden || undefined}>
      {TICKS.map((t) => {
        const up = t.change >= 0
        return (
          <li key={t.code} className="mono num flex items-center gap-3 text-[11px] uppercase tracking-[0.14em]">
            <span className="text-ink-2">{t.code}</span>
            <span className={cn(up ? 'text-gain' : 'text-loss')}>
              {up ? '+' : ''}
              {t.change.toFixed(1)}%
            </span>
            <span aria-hidden="true" className="h-3 w-px bg-white/15" />
          </li>
        )
      })}
    </ul>
  )
}

export function MarketTicker() {
  return (
    <div
      className="relative z-10 border-y border-white/10 bg-void/60 backdrop-blur-md"
      role="region"
      aria-label="Sample market ticker, illustrative data only"
    >
      <div className="mx-auto flex max-w-page items-center gap-5 px-4 sm:px-6">
        <span className="mono hidden shrink-0 border-r border-white/15 py-3 pr-5 text-[10px] uppercase tracking-[0.2em] text-amber-200 sm:block">
          Sample data / not live
        </span>
        <div className="relative min-w-0 flex-1 overflow-hidden py-3 [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)]">
          <div className="animate-marquee flex w-max">
            <Row />
            <Row hidden />
          </div>
        </div>
      </div>
    </div>
  )
}
