import { Logo } from '@/components/ui/Logo'
import { FOOTER_LINKS } from '@/data/landing'

function LinkGroup({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div>
      <h3 className="mono text-[11px] font-medium uppercase tracking-[0.24em] text-cyan-300">{title}</h3>
      <ul className="mt-4 space-y-3">
        {links.map((l) => (
          <li key={l.label}>
            <a
              href={l.href}
              onClick={l.href === '#' ? (e) => e.preventDefault() : undefined}
              className="text-sm text-ink-muted transition-colors hover:text-white"
            >
              {l.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function Footer() {
  return (
    <footer className="relative border-t border-white/10 bg-void">
      <div aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/60 to-transparent" />
      <div className="mx-auto max-w-page px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-pretty text-sm leading-relaxed text-ink-muted">
              A gamified way to learn portfolio strategy. Build virtual portfolios, take on challenges, and
              sharpen your market skills.
            </p>
          </div>
          <LinkGroup title="Product" links={FOOTER_LINKS.product} />
          <LinkGroup title="Resources" links={FOOTER_LINKS.resources} />
          <LinkGroup title="Community" links={FOOTER_LINKS.social} />
        </div>

        <div className="mt-12 border-t border-white/10 pt-6">
          <p className="max-w-3xl text-pretty text-xs leading-relaxed text-ink-muted">
            StockQuest is an educational simulation. All portfolios, balances, trades, and scores are virtual
            and do not involve real securities or real money. Nothing here is investment advice, and
            simulated results do not predict or represent real financial returns. Values shown on this page
            are sample data for illustration.
          </p>
          <p className="mt-4 text-xs text-ink-muted">&copy; 2026 StockQuest. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
