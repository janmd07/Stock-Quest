import { useState } from 'react'
import { motion } from 'framer-motion'
import { PortfolioBuilder } from '@/components/portfolio/PortfolioBuilder'
import { TradingArena } from '@/components/arena/TradingArena'
import { StrategyLab } from '@/components/lab/StrategyLab'
import { CommunityHub } from '@/components/community/CommunityHub'
import { LeaderboardView } from '@/components/community/LeaderboardView'
import { RewardsCenter } from '@/components/rewards/RewardsCenter'
import { UserProfileView } from '@/components/profile/UserProfileView'
import { LiveBaseStocksView } from '@/components/baseStocks/LiveBaseStocksView'
import { LiveStrategyHub } from '@/components/strategies/LiveStrategyHub'
import { ExecutionCenter } from '@/components/execution/ExecutionCenter'
import { calculateTotalPlayerXP } from '@/lib/rewards/rewardEngine'
import { AchievementShowcase } from './AchievementShowcase'
import { BlockchainHud } from './BlockchainHud'
import { ComingSoonView } from './ComingSoonView'
import { FeaturedChallenges } from './FeaturedChallenges'
import { PlayerOverview } from './PlayerOverview'
import { RecentActivityTimeline } from './RecentActivityTimeline'
import { SIDEBAR_ITEMS, Sidebar } from './Sidebar'
import { StatsOverview } from './StatsOverview'
import { TopNav } from './TopNav'

interface DashboardLayoutProps {
  onExitToLanding: () => void
  initialTab?: string
}

export function DashboardLayout({ onExitToLanding, initialTab = 'dashboard' }: DashboardLayoutProps) {
  const [activeTab, setActiveTab] = useState<string>(initialTab)
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState<boolean>(false)
  const [bonusXP, setBonusXP] = useState<number>(() => {
    if (typeof window === 'undefined') return 0
    try {
      const stats = calculateTotalPlayerXP()
      return Math.max(0, stats.totalXP - 2340)
    } catch {
      return 0
    }
  })

  const activeItem = SIDEBAR_ITEMS.find((s) => s.id === activeTab)
  const activeTitle = activeItem?.label || 'Dashboard'

  return (
    <div className="relative min-h-screen bg-void text-ink overflow-x-hidden">
      {/* Perspective grid floor & ambient lights */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_80%_60%_at_50%_-20%,rgba(47,107,255,0.18),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 left-0 right-0 -z-10 h-1/2 overflow-hidden opacity-30"
      >
        <div className="grid-floor absolute inset-x-[-30%] bottom-0 h-[250%]" />
      </div>

      {/* Sidebar (Desktop + Mobile) */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((v) => !v)}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onExitToLanding={onExitToLanding}
      />

      {/* Main Content Area */}
      <div
        className={`flex min-h-screen flex-col transition-[padding] duration-300 ${
          sidebarCollapsed ? 'lg:pl-20' : 'lg:pl-64'
        }`}
      >
        {/* Top Navigation */}
        <TopNav
          activeTabTitle={activeTitle}
          onToggleMobileSidebar={() => setMobileSidebarOpen(true)}
          onNavigateToTab={setActiveTab}
          onExitToLanding={onExitToLanding}
        />

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            {activeTab === 'dashboard' ? (
              <motion.div
                key="dashboard-home"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
                className="space-y-6 sm:space-y-8"
              >
                {/* 1. Player Overview with dynamic completion XP */}
                <PlayerOverview bonusXP={bonusXP} />

                {/* 2. Statistics Overview */}
                <StatsOverview />

                {/* 3. Dual-Chain Ledger HUD (Phase 7 Blockchain Integration) */}
                <BlockchainHud />

                {/* 4. Featured Challenges */}
                <FeaturedChallenges onNavigateToArena={() => setActiveTab('trading-arena')} />

                {/* 5. Achievement Showcase */}
                <AchievementShowcase />

                {/* 6. Recent Activity Timeline */}
                <RecentActivityTimeline />
              </motion.div>
            ) : activeTab === 'portfolio-builder' ? (
              <motion.div
                key="portfolio-builder"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
              >
                <PortfolioBuilder
                  onReturnToDashboard={() => setActiveTab('dashboard')}
                  onAwardXP={(amount) => setBonusXP((prev) => prev + amount)}
                />
              </motion.div>
            ) : activeTab === 'trading-arena' ? (
              <motion.div
                key="trading-arena"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
              >
                <TradingArena
                  onReturnToDashboard={() => setActiveTab('dashboard')}
                  onAwardXP={(amount) => setBonusXP((prev) => prev + amount)}
                />
              </motion.div>
            ) : activeTab === 'strategy-lab' ? (
              <motion.div
                key="strategy-lab"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
              >
                <StrategyLab
                  onReturnToDashboard={() => setActiveTab('dashboard')}
                  onAwardXP={(amount) => setBonusXP((prev) => prev + amount)}
                />
              </motion.div>
            ) : activeTab === 'live-base-stocks' ? (
              <motion.div
                key="live-base-stocks"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
              >
                <LiveBaseStocksView
                  onReturnToDashboard={() => setActiveTab('dashboard')}
                />
              </motion.div>
            ) : activeTab === 'programmable-strategies' ? (
              <motion.div
                key="programmable-strategies"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
              >
                <LiveStrategyHub
                  onReturnToDashboard={() => setActiveTab('dashboard')}
                />
              </motion.div>
            ) : activeTab === 'execution-center' ? (
              <motion.div
                key="execution-center"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
              >
                <ExecutionCenter
                  onReturnToDashboard={() => setActiveTab('dashboard')}
                />
              </motion.div>
            ) : activeTab === 'community-challenges' ? (
              <motion.div
                key="community-challenges"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
              >
                <CommunityHub
                  onReturnToDashboard={() => setActiveTab('dashboard')}
                  onLaunchGameplayModule={(tabId) => setActiveTab(tabId)}
                  onAwardXP={(amount) => setBonusXP((prev) => prev + amount)}
                />
              </motion.div>
            ) : activeTab === 'leaderboard' ? (
              <motion.div
                key="leaderboard"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
              >
                <LeaderboardView
                  onReturnToDashboard={() => setActiveTab('dashboard')}
                />
              </motion.div>
            ) : activeTab === 'achievements' ? (
              <motion.div
                key="achievements"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
              >
                <RewardsCenter
                  onReturnToDashboard={() => setActiveTab('dashboard')}
                  onAwardXP={(amount) => setBonusXP((prev) => prev + amount)}
                />
              </motion.div>
            ) : activeTab === 'profile' ? (
              <motion.div
                key="profile"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
              >
                <UserProfileView
                  onReturnToDashboard={() => setActiveTab('dashboard')}
                  onNavigateToTab={setActiveTab}
                />
              </motion.div>
            ) : activeTab === 'settings' ? (
              <motion.div
                key="settings"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div className="flex flex-col gap-1 border-b border-white/10 pb-4">
                  <h1 className="display text-2xl font-bold uppercase tracking-wide text-white">
                    Blockchain & <span className="text-gradient">Network Settings</span>
                  </h1>
                  <p className="text-xs text-ink-2">
                    Manage connected Web3 wallets, dual-chain testnet parameters, and onchain portfolio verification records.
                  </p>
                </div>
                <BlockchainHud />
              </motion.div>
            ) : (
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
              >
                <ComingSoonView
                  tabId={activeTab}
                  onReturnToDashboard={() => setActiveTab('dashboard')}
                />
              </motion.div>
            )}
          </div>
        </main>

        {/* Minimal Terminal Footer */}
        <footer className="border-t border-white/5 bg-void/50 px-4 py-4 text-center text-xs text-ink-muted">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 sm:flex-row">
            <span className="mono text-[10px] uppercase tracking-wider">
              StockQuest Terminal v0.7 // Phase 7: Dual-Chain Blockchain Integration (Base Sepolia & Arc Testnet)
            </span>
            <span className="mono text-[10px] text-cyan-300/80">
              Testnet Environments Only // No Real Funds At Risk
            </span>
          </div>
        </footer>
      </div>
    </div>
  )
}
