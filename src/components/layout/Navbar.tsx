import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Logo } from '@/components/ui/Logo'
import { NAV_ITEMS } from '@/data/landing'
import { comingSoon } from '@/lib/comingSoon'
import { cn } from '@/lib/cn'

interface NavbarProps {
  onEnterDashboard?: () => void
}

export function Navbar({ onEnterDashboard }: NavbarProps = {}) {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500',
        scrolled || open
          ? 'border-b border-white/10 bg-void/75 backdrop-blur-xl'
          : 'border-b border-transparent bg-gradient-to-b from-void/70 to-transparent',
      )}
    >
      <nav aria-label="Primary" className="mx-auto flex h-16 max-w-page items-center justify-between px-4 sm:px-6 lg:h-[72px]">
        <a href="#home" aria-label="StockQuest home" className="rounded-lg">
          <Logo />
        </a>

        <ul className="hidden items-center gap-9 lg:flex">
          {NAV_ITEMS.map((item) => (
            <li key={item.label}>
              <a
                href={item.href}
                className="group relative py-2 text-[12px] font-medium uppercase tracking-[0.18em] text-ink-2 transition-colors hover:text-white"
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-gradient-to-r from-brand-soft to-cyan-300 transition-transform duration-300 group-hover:scale-x-100"
                />
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-6 lg:flex">
          <button
            type="button"
            onClick={() => (onEnterDashboard ? onEnterDashboard() : comingSoon('Sign in'))}
            className="min-h-11 text-[12px] font-medium uppercase tracking-[0.18em] text-ink-2 transition-colors hover:text-white"
          >
            Sign In
          </button>
          <Button onClick={() => (onEnterDashboard ? onEnterDashboard() : comingSoon('Gameplay'))}>
            Enter StockQuest
          </Button>
        </div>

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-md text-white transition-colors hover:bg-white/10 lg:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden lg:hidden"
          >
            <ul className="mx-auto flex max-w-page flex-col px-4 pb-3 pt-1 sm:px-6">
              {NAV_ITEMS.map((item) => (
                <li key={item.label} className="border-b border-white/[0.06] last:border-0">
                  <a
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="display flex min-h-14 items-center text-lg font-semibold uppercase tracking-[0.08em] text-ink-2 hover:text-white"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mx-auto grid max-w-page grid-cols-1 gap-3 px-4 pb-6 sm:px-6">
              <Button
                onClick={() => {
                  setOpen(false)
                  if (onEnterDashboard) {
                    onEnterDashboard()
                  } else {
                    comingSoon('Gameplay')
                  }
                }}
              >
                Enter StockQuest
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setOpen(false)
                  if (onEnterDashboard) {
                    onEnterDashboard()
                  } else {
                    comingSoon('Sign in')
                  }
                }}
              >
                Sign In
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
