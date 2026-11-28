import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Bell, CheckCheck, Clock, ShieldAlert, Sparkles, TrendingUp, Trophy } from 'lucide-react'
import { toast } from 'sonner'
import { DEMO_NOTIFICATIONS, type NotificationItem } from '@/data/dashboard'

const NOTIF_ICONS = {
  performance: TrendingUp,
  challenge: Trophy,
  rank: Sparkles,
  system: ShieldAlert,
}

export function NotificationPopover() {
  const [open, setOpen] = useState(false)
  const [notifications, setNotifications] = useState<NotificationItem[]>(DEMO_NOTIFICATIONS)
  const popoverRef = useRef<HTMLDivElement>(null)

  const unreadCount = notifications.filter((n) => !n.read).length

  // Click outside to close
  useEffect(() => {
    if (!open) return
    const handleClick = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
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

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
    toast.success('All notifications marked as read')
  }

  const handleItemClick = (notif: NotificationItem) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notif.id ? { ...n, read: true } : n))
    )
    toast(notif.title, {
      description: notif.message,
    })
  }

  return (
    <div className="relative" ref={popoverRef}>
      {/* Bell Button */}
      <button
        type="button"
        aria-label={`Notifications, ${unreadCount} unread`}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-night-950/80 text-ink-2 transition-colors hover:border-cyan-300/40 hover:text-white"
      >
        <Bell className="h-5 w-5" />
        {unreadCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-cyan-400 text-[10px] font-bold text-void shadow-[0_0_8px_rgba(34,211,238,0.8)]">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Popover Dropdown */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="holo absolute right-0 top-12 z-50 w-80 sm:w-96 overflow-hidden rounded-xl border border-cyan-400/30 p-4 shadow-[0_12px_40px_rgba(0,0,0,0.8)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <span className="display text-sm font-bold uppercase tracking-wider text-white">
                  Notifications
                </span>
                <span className="rounded-full bg-cyan-400/20 px-2 py-0.5 text-[10px] font-bold text-cyan-200">
                  {unreadCount} new
                </span>
              </div>

              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="flex items-center gap-1 text-[11px] mono text-cyan-300 hover:text-cyan-100 transition-colors"
                >
                  <CheckCheck className="h-3 w-3" />
                  Mark all read
                </button>
              )}
            </div>

            {/* List */}
            <div className="mt-3 max-h-72 divide-y divide-white/5 overflow-y-auto">
              {notifications.length === 0 ? (
                <p className="py-6 text-center text-xs text-ink-muted">No notifications</p>
              ) : (
                notifications.map((item) => {
                  const Icon = NOTIF_ICONS[item.type] || Bell
                  return (
                    <div
                      key={item.id}
                      onClick={() => handleItemClick(item)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleItemClick(item)}
                      className={`flex items-start gap-3 p-2.5 rounded-lg transition-colors cursor-pointer select-none ${
                        item.read ? 'opacity-60 hover:opacity-100' : 'bg-cyan-950/20 hover:bg-cyan-900/30'
                      }`}
                    >
                      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-night-900 border border-white/10 text-cyan-300">
                        <Icon className="h-3.5 w-3.5" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-semibold text-white truncate">
                            {item.title}
                          </p>
                          <div className="flex items-center gap-1 text-[10px] mono text-ink-muted">
                            <Clock className="h-2.5 w-2.5" />
                            <span>{item.time}</span>
                          </div>
                        </div>
                        <p className="mt-0.5 text-[11px] text-ink-2 line-clamp-2">
                          {item.message}
                        </p>
                      </div>

                      {!item.read && (
                        <span className="h-2 w-2 shrink-0 self-center rounded-full bg-cyan-400 shadow-[0_0_6px_rgba(34,211,238,0.9)]" />
                      )}
                    </div>
                  )
                })
              )}
            </div>

            <div className="mt-3 border-t border-white/10 pt-2 text-center">
              <span className="mono text-[9px] uppercase tracking-wider text-ink-muted">
                Demo notifications feed // Simulation events only
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
