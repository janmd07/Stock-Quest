import { useEffect, useState } from 'react'
import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion'
import { Footer } from '@/components/layout/Footer'
import { Navbar } from '@/components/layout/Navbar'
import { FinalCta } from '@/components/sections/FinalCta'
import { GameModes } from '@/components/sections/GameModes'
import { Hero } from '@/components/sections/Hero'
import { HowItWorks } from '@/components/sections/HowItWorks'
import { LeaderboardPreview } from '@/components/sections/LeaderboardPreview'
import { Networks } from '@/components/sections/Networks'
import { DashboardLayout } from '@/components/dashboard/DashboardLayout'

function ScrollProgress() {
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 })
  if (reduce) return null
  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[55] h-[2px] origin-left bg-gradient-to-r from-violet-quest via-brand-soft to-ice shadow-[0_0_12px_rgba(56,189,248,0.8)]"
    />
  )
}

function parseView(): { isDashboard: boolean; initialTab: string } {
  if (typeof window === 'undefined') return { isDashboard: false, initialTab: 'dashboard' }
  const params = new URLSearchParams(window.location.search)
  const view = params.get('view')
  if (view === 'portfolio-builder') {
    return { isDashboard: true, initialTab: 'portfolio-builder' }
  }
  if (view === 'trading-arena' || view === 'arena') {
    return { isDashboard: true, initialTab: 'trading-arena' }
  }
  if (view === 'strategy-lab' || view === 'lab') {
    return { isDashboard: true, initialTab: 'strategy-lab' }
  }
  if (view === 'live-base-stocks' || view === 'base-stocks' || view === 'live-stocks' || view === 'stocks') {
    return { isDashboard: true, initialTab: 'live-base-stocks' }
  }
  if (view === 'programmable-strategies' || view === 'live-strategies' || view === 'strategies') {
    return { isDashboard: true, initialTab: 'programmable-strategies' }
  }
  if (view === 'execution-center' || view === 'execution' || view === 'trade') {
    return { isDashboard: true, initialTab: 'execution-center' }
  }
  if (view === 'community-challenges' || view === 'community') {
    return { isDashboard: true, initialTab: 'community-challenges' }
  }
  if (view === 'leaderboard') {
    return { isDashboard: true, initialTab: 'leaderboard' }
  }
  if (view === 'achievements') {
    return { isDashboard: true, initialTab: 'achievements' }
  }
  if (view === 'profile') {
    return { isDashboard: true, initialTab: 'profile' }
  }
  if (view === 'dashboard' || window.location.pathname.endsWith('/dashboard')) {
    return { isDashboard: true, initialTab: 'dashboard' }
  }
  return { isDashboard: false, initialTab: 'dashboard' }
}

export default function App() {
  const [viewState, setViewState] = useState(parseView)

  useEffect(() => {
    const handlePopState = () => {
      setViewState(parseView())
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const enterDashboard = (tab = 'dashboard') => {
    setViewState({ isDashboard: true, initialTab: tab })
    const url = new URL(window.location.href)
    url.searchParams.set('view', tab)
    window.history.pushState(null, '', url.pathname + url.search)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const exitToLanding = () => {
    setViewState({ isDashboard: false, initialTab: 'dashboard' })
    const url = new URL(window.location.href)
    url.searchParams.delete('view')
    const target = url.pathname.endsWith('/dashboard')
      ? url.pathname.replace(/\/dashboard$/, '') || '/'
      : url.pathname + (url.search ? url.search : '')
    window.history.pushState(null, '', target)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSelectMode = (modeId: string) => {
    if (modeId === 'builder') {
      enterDashboard('portfolio-builder')
    } else if (modeId === 'arena') {
      enterDashboard('trading-arena')
    } else if (modeId === 'lab') {
      enterDashboard('strategy-lab')
    } else {
      enterDashboard('dashboard')
    }
  }

  if (viewState.isDashboard) {
    return (
      <DashboardLayout
        onExitToLanding={exitToLanding}
        initialTab={viewState.initialTab}
      />
    )
  }

  return (
    <div className="min-h-dvh bg-void text-ink">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-brand focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <ScrollProgress />
      <Navbar onEnterDashboard={() => enterDashboard('dashboard')} />
      <main id="main">
        <Hero onEnterDashboard={() => enterDashboard('dashboard')} />
        <GameModes onSelectMode={handleSelectMode} />
        <HowItWorks />
        <Networks />
        <LeaderboardPreview />
        <FinalCta onEnterDashboard={() => enterDashboard('dashboard')} />
      </main>
      <Footer />
    </div>
  )
}
