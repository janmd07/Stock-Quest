import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, LogOut, Shield, Sparkles, User, Volume2, VolumeX } from 'lucide-react'
import { toast } from 'sonner'
import { DEMO_PLAYER_PROFILE } from '@/data/dashboard'

interface ProfileDropdownProps {
  onNavigateToTab: (tabId: string) => void
  onExitToLanding: () => void
}

export function ProfileDropdown({ onNavigateToTab, onExitToLanding }: ProfileDropdownProps) {
  const [open, setOpen] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    window.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('mousedown', handleClick)
      window.removeEventListener('keydown', handleKey)
    }
  }, [open])

  const toggleSound = () => {
    const next = !soundEnabled
    setSoundEnabled(next)
    toast(next ? 'Simulated Audio Enabled' : 'Audio FX Muted')
  }

  return (
    <div className="relative" ref={menuRef}>
      {/* Trigger Button */}
      <button
        type="button"
        aria-label="Player profile menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2.5 rounded-lg border border-white/10 bg-night-950/80 p-1.5 pr-2.5 text-xs text-ink transition-colors hover:border-cyan-300/40 hover:bg-white/[0.04]"
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr from-brand-deep to-violet-quest text-white shadow-[0_0_10px_rgba(56,189,248,0.4)]">
          <Shield className="h-4 w-4" />
        </div>
        <div className="hidden text-left sm:block">
          <p className="font-semibold text-white leading-tight">{DEMO_PLAYER_PROFILE.username}</p>
          <p className="mono text-[10px] text-cyan-300">Level {DEMO_PLAYER_PROFILE.level}</p>
        </div>
        <ChevronDown
          className={`h-3.5 w-3.5 text-ink-muted transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="holo absolute right-0 top-12 z-50 w-64 overflow-hidden rounded-xl border border-cyan-400/30 p-2 shadow-[0_12px_40px_rgba(0,0,0,0.8)]"
          >
            {/* User header */}
            <div className="border-b border-white/10 p-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-brand-deep to-violet-quest text-white">
                  <Shield className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">{DEMO_PLAYER_PROFILE.username}</p>
                  <p className="mono text-[10px] text-cyan-300">{DEMO_PLAYER_PROFILE.title}</p>
                  <p className="mono text-[9px] text-ink-muted">Simulated Address: 0xDEMO...7F42</p>
                </div>
              </div>
            </div>

            {/* Menu Items */}
            <div className="mt-2 space-y-1">
              <button
                type="button"
                onClick={() => {
                  setOpen(false)
                  onNavigateToTab('profile')
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-ink-2 hover:bg-white/[0.06] hover:text-white transition-colors"
              >
                <User className="h-4 w-4 text-cyan-300" />
                <span>Player Profile & Stats</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setOpen(false)
                  onNavigateToTab('achievements')
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-ink-2 hover:bg-white/[0.06] hover:text-white transition-colors"
              >
                <Sparkles className="h-4 w-4 text-violet-300" />
                <span>View Achievements</span>
              </button>

              <button
                type="button"
                onClick={toggleSound}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium text-ink-2 hover:bg-white/[0.06] hover:text-white transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  {soundEnabled ? (
                    <Volume2 className="h-4 w-4 text-gain" />
                  ) : (
                    <VolumeX className="h-4 w-4 text-ink-muted" />
                  )}
                  <span>Simulated Audio FX</span>
                </div>
                <span className="mono text-[10px] text-ink-muted">
                  {soundEnabled ? 'ON' : 'OFF'}
                </span>
              </button>

              <div className="border-t border-white/10 pt-1" />

              <button
                type="button"
                onClick={() => {
                  setOpen(false)
                  onExitToLanding()
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-loss hover:bg-loss/10 transition-colors"
              >
                <LogOut className="h-4 w-4" />
                <span>Exit to Landing Page</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
