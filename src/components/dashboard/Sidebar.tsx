import { Award, ChevronLeft, ChevronRight, Cpu, FlaskConical, Globe, HelpCircle, Layers, LayoutDashboard, LogOut, Settings, Swords, Trophy, User, Users, X, Zap } from 'lucide-react'
import { LogoMark } from '@/components/ui/Logo'
import { Badge } from '@/components/ui/Badge'
import { cn } from '@/lib/cn'

export interface NavSidebarItem {
  id: string
  label: string
  icon: typeof LayoutDashboard
  badge?: string
  tone?: 'blue' | 'violet' | 'cyan' | 'amber'
  isImplemented?: boolean
}

export const SIDEBAR_ITEMS: NavSidebarItem[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    isImplemented: true,
  },
  {
    id: 'portfolio-builder',
    label: 'Portfolio Builder',
    icon: Layers,
    badge: 'Playable',
    tone: 'cyan',
    isImplemented: true,
  },
  {
    id: 'trading-arena',
    label: 'Trading Arena',
    icon: Swords,
    badge: 'Playable',
    tone: 'violet',
    isImplemented: true,
  },
  {
    id: 'strategy-lab',
    label: 'Strategy Lab',
    icon: FlaskConical,
    badge: 'Playable',
    tone: 'cyan',
    isImplemented: true,
  },
  {
    id: 'live-base-stocks',
    label: 'Live Base Stocks',
    icon: Globe,
    badge: 'Base 8453',
    tone: 'cyan',
    isImplemented: true,
  },
  {
    id: 'programmable-strategies',
    label: 'Strategy Engine',
    icon: Cpu,
    badge: 'Base 8453',
    tone: 'cyan',
    isImplemented: true,
  },
  {
    id: 'execution-center',
    label: 'Execution Center',
    icon: Zap,
    badge: 'Phase 8.3.2',
    tone: 'cyan',
    isImplemented: true,
  },
  {
    id: 'community-challenges',
    label: 'Community Challenges',
    icon: Users,
    badge: 'Active',
    tone: 'amber',
    isImplemented: true,
  },
  {
    id: 'leaderboard',
    label: 'Leaderboard',
    icon: Trophy,
    badge: 'Global',
    tone: 'amber',
    isImplemented: true,
  },
  {
    id: 'achievements',
    label: 'Achievements',
    icon: Award,
    badge: 'Rewards',
    tone: 'violet',
    isImplemented: true,
  },
  {
    id: 'profile',
    label: 'Profile',
    icon: User,
    badge: 'Strategist',
    tone: 'cyan',
    isImplemented: true,
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: Settings,
    badge: 'Dual-Chain',
    tone: 'cyan',
    isImplemented: true,
  },
]

interface SidebarProps {
  activeTab: string
  onSelectTab: (id: string) => void
  collapsed: boolean
  onToggleCollapse: () => void
  mobileOpen: boolean
  onCloseMobile: () => void
  onExitToLanding: () => void
}

export function Sidebar({
  activeTab,
  onSelectTab,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onExitToLanding,
}: SidebarProps) {
  const content = (isMobile = false) => (
    <div className="flex h-full flex-col justify-between p-4">
      {/* Top Branding */}
      <div>
        <div className="flex items-center justify-between pb-6 border-b border-white/10">
          <div
            className="flex items-center gap-2.5 cursor-pointer"
            onClick={onExitToLanding}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onExitToLanding()}
            title="Return to StockQuest Landing Page"
          >
            <LogoMark className="h-8 w-8 shrink-0" />
            {(!collapsed || isMobile) && (
              <div className="min-w-0">
                <span className="display text-base font-bold uppercase tracking-wider text-white">
                  Stock<span className="text-cyan-300">Quest</span>
                </span>
                <span className="mono block text-[9px] uppercase tracking-widest text-brand-soft">
                  Strategy Terminal
                </span>
              </div>
            )}
          </div>

          {/* Mobile close button */}
          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              className="rounded-lg p-1.5 text-ink-muted hover:bg-white/10 hover:text-white"
              aria-label="Close sidebar navigation"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            /* Desktop collapse toggle */
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden lg:flex h-7 w-7 items-center justify-center rounded-md border border-white/10 bg-night-950 text-ink-muted hover:border-cyan-300/40 hover:text-white transition-colors"
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        {/* Navigation list */}
        <nav aria-label="Dashboard views" className="mt-6 space-y-1">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id)
                  if (isMobile) onCloseMobile()
                }}
                title={collapsed && !isMobile ? item.label : undefined}
                className={cn(
                  'group relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wider transition-all select-none',
                  isActive
                    ? 'border border-cyan-400/40 bg-gradient-to-r from-brand/20 via-cyan-950/40 to-transparent text-white shadow-[0_0_15px_rgba(56,189,248,0.2)]'
                    : 'text-ink-2 hover:bg-white/[0.05] hover:text-white',
                  collapsed && !isMobile && 'justify-center px-2',
                )}
              >
                {/* Active marker pill */}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute -left-4 top-1.5 bottom-1.5 w-1 rounded-r bg-cyan-300 shadow-[0_0_8px_rgba(34,211,238,0.9)]"
                  />
                )}

                <Icon
                  className={cn(
                    'h-4 w-4 shrink-0 transition-colors',
                    isActive ? 'text-cyan-300 drop-shadow-[0_0_6px_rgba(34,211,238,0.8)]' : 'text-ink-muted group-hover:text-white',
                  )}
                />

                {(!collapsed || isMobile) && (
                  <div className="flex flex-1 items-center justify-between">
                    <span className="truncate">{item.label}</span>
                    {item.badge && (
                      <Badge
                        tone={item.tone || 'neutral'}
                        className="py-0 px-1 text-[8px] font-mono"
                      >
                        {item.badge}
                      </Badge>
                    )}
                  </div>
                )}
              </button>
            )
          })}
        </nav>
      </div>

      {/* Bottom section: Return to Landing */}
      <div className="border-t border-white/10 pt-4 space-y-2">
        {(!collapsed || isMobile) && (
          <div className="rounded-lg border border-brand/20 bg-brand/5 p-3 text-[11px] text-ink-2">
            <div className="flex items-center gap-1.5 font-semibold text-cyan-200">
              <HelpCircle className="h-3.5 w-3.5 text-cyan-300" />
              <span>Simulation Mode</span>
            </div>
            <p className="mt-1 text-ink-muted text-[10px] leading-relaxed">
              Virtual balances only. Live contract execution activates in Phase 3.
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={onExitToLanding}
          className={cn(
            'flex w-full items-center gap-2.5 rounded-lg border border-white/10 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-ink-2 hover:bg-white/[0.06] hover:text-white transition-colors',
            collapsed && !isMobile && 'justify-center px-2',
          )}
          title="Exit to Landing Page"
        >
          <LogOut className="h-4 w-4 text-brand-soft shrink-0" />
          {(!collapsed || isMobile) && <span>Exit to Landing</span>}
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 hidden border-r border-white/10 bg-void/90 backdrop-blur-xl transition-[width] duration-300 lg:block',
          collapsed ? 'w-20' : 'w-64',
        )}
      >
        {content(false)}
      </aside>

      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-50 bg-void/80 backdrop-blur-md lg:hidden"
        />
      )}

      {/* Mobile Drawer Panel */}
      <div
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] border-r border-white/10 bg-void/95 backdrop-blur-2xl transition-transform duration-300 ease-in-out lg:hidden',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        {content(true)}
      </div>
    </>
  )
}
