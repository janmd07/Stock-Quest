import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Reveal } from '@/components/ui/Reveal'
import { comingSoon } from '@/lib/comingSoon'

interface FinalCtaProps {
  onEnterDashboard?: () => void
}

export function FinalCta({ onEnterDashboard }: FinalCtaProps = {}) {
  return (
    <section aria-labelledby="cta-title" className="relative isolate overflow-hidden border-t border-white/[0.07] px-4 py-32 sm:px-6 sm:py-44">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,#02040b_0%,#050a1c_40%,#0a1236_100%)]" />
      {/* horizon sun */}
      <div
        aria-hidden="true"
        className="animate-breathe absolute bottom-[-18%] left-1/2 -z-10 aspect-square w-[min(160vw,1100px)] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(165,243,252,0.55),rgba(47,107,255,0.4)_35%,rgba(139,92,246,0.25)_60%,transparent_75%)] blur-xl"
      />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-[34%] overflow-hidden">
        <div className="grid-floor absolute inset-x-[-30%] bottom-0 h-[300%]" />
      </div>
      <div aria-hidden="true" className="vignette absolute inset-0 -z-10" />

      <Reveal>
        <div className="mx-auto max-w-4xl text-center">
          <p className="mono text-[11px] uppercase tracking-[0.3em] text-cyan-200">The market is waiting</p>
          <h2 id="cta-title" className="display mt-6 text-balance text-[clamp(2.4rem,7vw,5.5rem)] font-bold uppercase leading-[0.95] text-white">
            Your next market challenge <span className="text-gradient">starts here.</span>
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-pretty text-lg text-ink-2">
            Practice with virtual balances, learn by doing, and see how far your strategy can go.
          </p>
          <div className="mt-11 flex justify-center">
            <Button
              size="lg"
              onClick={() => (onEnterDashboard ? onEnterDashboard() : comingSoon('Gameplay'))}
            >
              Start Playing
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </Reveal>
    </section>
  )
}
