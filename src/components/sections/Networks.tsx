import { Reveal } from '@/components/ui/Reveal'
import { Badge } from '@/components/ui/Badge'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { cn } from '@/lib/cn'

const NETWORKS = [
  { name: 'Base Sepolia', tone: 'text-brand-soft', ring: 'border-brand/50', glow: 'rgba(47,107,255,0.35)', spin: 'animate-spin-slow' },
  { name: 'Arc Testnet', tone: 'text-cyan-200', ring: 'border-cyan-300/50', glow: 'rgba(34,211,238,0.3)', spin: 'animate-spin-slower' },
]

function Portal({ n }: { n: (typeof NETWORKS)[number] }) {
  return (
    <li className="flex flex-col items-center text-center">
      <div className="relative aspect-square w-56 sm:w-64">
        <div aria-hidden="true" className="absolute inset-0 rounded-full blur-2xl" style={{ background: `radial-gradient(closest-side, ${n.glow}, transparent)` }} />
        <div aria-hidden="true" className={cn('absolute inset-0 rounded-full border border-dashed', n.ring, n.spin)} />
        <div aria-hidden="true" className={cn('absolute inset-[9%] rounded-full border opacity-70', n.ring)} />
        <div aria-hidden="true" className="absolute inset-[18%] rounded-full border border-white/10 bg-night-950/70" />
        <div className="absolute inset-0 flex flex-col items-center justify-center px-8">
          <span className={cn('display text-xl font-bold uppercase leading-tight sm:text-2xl', n.tone)}>{n.name}</span>
          <span className="mono mt-2 text-[10px] uppercase tracking-[0.24em] text-ink-muted">Testnet</span>
        </div>
      </div>
      <Badge tone="amber" className="mt-6">
        Planned // Not active
      </Badge>
    </li>
  )
}

export function Networks() {
  return (
    <section id="networks" aria-labelledby="networks-title" className="relative overflow-hidden border-t border-white/[0.07] py-24 sm:py-32">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_50%_100%,rgba(34,211,238,0.14),transparent_70%)]"
      />
      <div className="relative mx-auto max-w-page px-4 sm:px-6">
        <Reveal>
          <SectionHeading
            id="networks-title"
            eyebrow="Network Support Preview"
            title={
              <>
                Gateways <span className="text-gradient">on the horizon</span>
              </>
            }
            description="We plan to add support for Base Sepolia and Arc Testnet. Blockchain features are planned and will be implemented in later development phases. Nothing on this page connects to a wallet or a network."
          />
        </Reveal>

        <Reveal delay={0.1}>
          <ul className="mt-16 flex flex-col items-center justify-center gap-14 sm:flex-row sm:gap-24" aria-label="Planned networks">
            {NETWORKS.map((n) => (
              <Portal key={n.name} n={n} />
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  )
}
