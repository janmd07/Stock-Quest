import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { CityScape } from '@/components/hero/CityScape'
import { HeroDashboard } from '@/components/hero/HeroDashboard'
import { MarketTicker } from '@/components/hero/MarketTicker'
import { comingSoon } from '@/lib/comingSoon'

interface HeroProps {
  onEnterDashboard?: () => void
}

export function Hero({ onEnterDashboard }: HeroProps = {}) {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const k = reduce ? 0 : 1
  const textY = useTransform(scrollYProgress, [0, 1], [0, -70 * k])
  const textOpacity = useTransform(scrollYProgress, [0, 0.6], [1, reduce ? 1 : 0.15])

  return (
    <section
      id="home"
      ref={ref}
      aria-labelledby="hero-title"
      className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-void"
    >
      <CityScape scrollYProgress={scrollYProgress} />

      <div className="relative z-10 mx-auto flex w-full max-w-page flex-1 items-center px-4 pb-14 pt-28 sm:px-6 lg:pt-24">
        <div className="grid w-full items-center gap-14 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <motion.div style={{ y: textY, opacity: textOpacity }} className="text-center lg:text-left">
            <motion.p
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="mono inline-flex items-center justify-center gap-3 text-[11px] font-medium uppercase tracking-[0.26em] text-cyan-200 sm:tracking-[0.3em]"
            >
              <span aria-hidden="true" className="hidden h-px w-8 bg-gradient-to-r from-transparent to-cyan-300 lg:block" />
              A simulation-first market universe
            </motion.p>

            <motion.h1
              id="hero-title"
              initial={reduce ? false : { opacity: 0, y: 28, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 1, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="display mt-6 text-[clamp(3rem,8.2vw,6.4rem)] font-bold uppercase leading-[0.92] text-white"
            >
              Build your
              <br />
              <span className="text-gradient">portfolio.</span>
              <br />
              Master the
              <br />
              <span className="text-gradient">market.</span>
            </motion.h1>

            <motion.p
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.5 }}
              className="mx-auto mt-7 max-w-xl text-pretty text-base leading-relaxed text-ink-2 sm:text-lg lg:mx-0"
            >
              Enter a new era of stock strategy. Build virtual portfolios, master market challenges, and compete in a
              world where every decision matters.
            </motion.p>

            <motion.div
              initial={reduce ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.65 }}
              className="mt-10 flex flex-col items-stretch gap-4 sm:flex-row sm:justify-center lg:justify-start"
            >
              <Button
                size="lg"
                onClick={() => (onEnterDashboard ? onEnterDashboard() : comingSoon('Gameplay'))}
              >
                Enter StockQuest
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button size="lg" variant="secondary" href="#game-modes">
                Explore the World
              </Button>
            </motion.div>

            <p className="mono mt-8 text-[10px] uppercase tracking-[0.2em] text-ink-muted">
              Virtual balances only // No real money, no real trades
            </p>
          </motion.div>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <HeroDashboard />
          </motion.div>
        </div>
      </div>

      <MarketTicker />
    </section>
  )
}
