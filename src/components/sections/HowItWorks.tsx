import { Reveal } from '@/components/ui/Reveal'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { STEPS } from '@/data/landing'

function hexPoints(r: number) {
  return Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 6
    return `${(32 + r * Math.cos(a)).toFixed(1)},${(32 + r * Math.sin(a)).toFixed(1)}`
  }).join(' ')
}

export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-title" className="relative overflow-hidden border-t border-white/[0.07] py-24 sm:py-32">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_0%,rgba(139,92,246,0.2),transparent_70%),linear-gradient(180deg,#02040b,#070b1f_50%,#02040b)]"
      />
      <div className="relative mx-auto max-w-page px-4 sm:px-6">
        <Reveal>
          <SectionHeading
            id="how-title"
            eyebrow="How It Works"
            title={
              <>
                The quest <span className="text-gradient">in three moves</span>
              </>
            }
            description="A simple loop designed to teach through play."
          />
        </Reveal>

        <ol className="relative mt-20 grid gap-16 md:grid-cols-3 md:gap-8 lg:gap-14">
          {/* path: horizontal on md+, vertical rail on mobile */}
          <div
            aria-hidden="true"
            className="absolute left-[31px] top-4 bottom-4 w-px bg-gradient-to-b from-cyan-300/0 via-cyan-300/60 to-violet-400/0 md:left-[8%] md:right-[8%] md:top-8 md:bottom-auto md:h-px md:w-auto md:bg-gradient-to-r md:from-brand/0 md:via-cyan-300/70 md:to-violet-400/0"
          />
          {STEPS.map((step, i) => {
            const Icon = step.icon
            return (
              <li key={step.title} className="relative">
                <Reveal delay={i * 0.12}>
                  <div className="flex gap-6 md:block">
                    <div className="relative shrink-0 md:mb-6 md:h-[200px]">
                      <span
                        aria-hidden="true"
                        className="display text-outline absolute left-0 top-9 hidden text-[9rem] font-bold leading-none md:block lg:text-[11rem]"
                      >
                        0{i + 1}
                      </span>
                      <div className="relative flex h-16 w-16 items-center justify-center">
                        <svg viewBox="0 0 64 64" className="absolute inset-0 h-full w-full" aria-hidden="true">
                          <polygon points={hexPoints(29)} fill="rgba(8,14,32,0.95)" stroke="#67e8f9" strokeWidth="1.5" style={{ filter: 'drop-shadow(0 0 8px rgba(34,211,238,0.7))' }} />
                        </svg>
                        <Icon className="relative h-6 w-6 text-cyan-200" aria-hidden="true" />
                      </div>
                    </div>
                    <div className="min-w-0">
                      <p className="mono text-[11px] uppercase tracking-[0.28em] text-violet-300 md:hidden">Step 0{i + 1}</p>
                      <p className="mono hidden text-[11px] uppercase tracking-[0.28em] text-violet-300 md:block">Step 0{i + 1}</p>
                      <h3 className="display mt-2 text-balance text-2xl font-bold uppercase leading-tight text-white">{step.title}</h3>
                      <p className="mt-3 max-w-sm text-pretty leading-relaxed text-ink-2/80">{step.description}</p>
                    </div>
                  </div>
                </Reveal>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
