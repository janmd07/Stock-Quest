import { useState } from 'react'
import { ArrowLeft, Menu, Sparkles, Wallet } from 'lucide-react'
import { useAccount } from 'wagmi'
import { Logo } from '@/components/ui/Logo'
import { DEMO_PLAYER_PROFILE } from '@/data/dashboard'
import { WalletModal } from '@/components/web3/WalletModal'
import { NetworkSelector } from './NetworkSelector'
import { NotificationPopover } from './NotificationPopover'
import { ProfileDropdown } from './ProfileDropdown'

interface TopNavProps {
  onToggleMobileSidebar: () => void
  onNavigateToTab: (tabId: string) => void
  onExitToLanding: () => void
  activeTabTitle: string
}

export function TopNav({
  onToggleMobileSidebar,
  onNavigateToTab,
  onExitToLanding,
  activeTabTitle,
}: TopNavProps) {
  const { address, isConnected } = useAccount()
  const [isWalletModalOpen, setIsWalletModalOpen] = useState(false)

  const shortenedAddress = address
    ? `${address.slice(0, 6)}...${address.slice(-4)}`
    : null

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 sm:h-[72px] items-center justify-between border-b border-white/10 bg-void/80 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
        {/* Left side: Mobile menu toggle & Breadcrumbs */}
        <div className="flex items-center gap-3 sm:gap-4">
          {/* Mobile menu trigger */}
          <button
            type="button"
            onClick={onToggleMobileSidebar}
            aria-label="Open navigation menu"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-night-950 text-white hover:bg-white/10 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Small Screen Logo / Desktop Breadcrumb */}
          <div className="lg:hidden">
            <Logo />
          </div>

          <div className="hidden lg:flex items-center gap-3">
            <button
              type="button"
              onClick={onExitToLanding}
              className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-muted hover:text-white transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Landing</span>
            </button>
            <span className="text-white/20">/</span>
            <span className="display text-sm font-bold uppercase tracking-wider text-white">
              {activeTabTitle}
            </span>
          </div>
        </div>

        {/* Right side: Network Selector, Wallet, Notifications, Level Badge, Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Network Selector (Dual-chain Base Sepolia / Arc Testnet) */}
          <NetworkSelector />

          {/* Web3 Wallet Connect / Address Pill */}
          <button
            type="button"
            onClick={() => setIsWalletModalOpen(true)}
            className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold transition-all ${
              isConnected
                ? 'border-cyan-400/40 bg-cyan-950/30 text-cyan-200 hover:border-cyan-400 hover:bg-cyan-950/50'
                : 'border-white/10 bg-night-950 text-ink-2 hover:border-cyan-300/40 hover:text-white'
            }`}
            aria-label={isConnected ? 'Manage connected wallet' : 'Connect web3 wallet'}
          >
            <Wallet className="h-3.5 w-3.5 text-cyan-300 shrink-0" />
            {isConnected ? (
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-gain animate-pulse" />
                <span className="mono text-xs text-white">{shortenedAddress}</span>
              </span>
            ) : (
              <span className="hidden sm:inline">Connect Wallet</span>
            )}
          </button>

          {/* Player Level Badge (Desktop) */}
          <div className="hidden md:flex items-center gap-1.5 rounded-lg border border-violet-400/30 bg-violet-500/10 px-2.5 py-1.5 text-xs">
            <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
            <span className="mono font-bold text-violet-300">
              Lvl {DEMO_PLAYER_PROFILE.level}
            </span>
          </div>

          {/* Notification Indicator with Dropdown */}
          <NotificationPopover />

          {/* Player Profile & Avatar Menu */}
          <ProfileDropdown
            onNavigateToTab={onNavigateToTab}
            onExitToLanding={onExitToLanding}
          />
        </div>
      </header>

      {/* Wallet Management Modal */}
      <WalletModal
        isOpen={isWalletModalOpen}
        onClose={() => setIsWalletModalOpen(false)}
      />
    </>
  )
}
