import { ArrowLeft, Clock, Construction, Layers, Sparkles } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { SIDEBAR_ITEMS } from './Sidebar'

interface ComingSoonViewProps {
  tabId: string
  onReturnToDashboard: () => void
}

const TAB_METADATA: Record<
  string,
  {
    title: string
    subtitle: string
    description: string
    features: string[]
    tone: 'blue' | 'violet' | 'cyan' | 'amber'
  }
> = {
  'portfolio-builder': {
    title: 'Portfolio Builder',
    subtitle: 'Construct Diversified Virtual Portfolios',
    description:
      'Customize sector allocations across Technology, Energy, Healthcare, and Finance with virtual funds. Test drag-and-drop allocation sliders, simulate historical stress events, and benchmark risk metrics.',
    features: [
      'Multi-asset simulated allocation engine',
      'Dynamic volatility and Sharpe ratio visualizers',
      'Historical crash backtesting (2008, 2020 simulation curves)',
      'Save, compare, and clone customized portfolio strategies',
    ],
    tone: 'blue',
  },
  'trading-arena': {
    title: 'Trading Arena',
    subtitle: 'Head-to-Head Simulated Rounds',
    description:
      'Engage in fast-paced timed trading tournaments using equal virtual bankrolls. Monitor leaderboard positions in real time as market simulation ticks unfold.',
    features: [
      'Synchronous round-based simulated market sessions',
      'Live bracket matching against peers and algorithmic rivals',
      'No real money loss — purely competitive strategic skill',
      'Winner badges and XP prize pools for top finishers',
    ],
    tone: 'violet',
  },
  'strategy-lab': {
    title: 'Strategy Lab',
    subtitle: 'Tactical Investing Puzzles & Missions',
    description:
      'Master financial concepts through bite-sized interactive challenges. Solve balancing riddles, optimize capital efficiency, and unlock higher strategist ranks.',
    features: [
      'Level-based scenario progression with increasing complexity',
      'Interactive asset reweighting puzzles under real-time constraints',
      'Deep dive learning modules on valuation, momentum, and risk hedging',
      'Earn rare insignia and profile honors for high score runs',
    ],
    tone: 'cyan',
  },
  'community-challenges': {
    title: 'Community Challenges',
    subtitle: 'Collaborative & Guild-based Market Quests',
    description:
      'Join forces with fellow strategists to hit collective portfolio goals, tackle syndicate bounties, and vote on community simulation parameters.',
    features: [
      'Weekly collaborative objectives with shared XP pools',
      'Custom user-generated simulated tournaments',
      'Guild formation and faction leaderboards',
      'Community discussion feeds and strategy breakdowns',
    ],
    tone: 'amber',
  },
  leaderboard: {
    title: 'Global Leaderboard',
    subtitle: 'Rankings & Hall of Fame',
    description:
      'Track the top-performing strategists across all simulation modes. Filter by daily, weekly, and all-time seasons to study elite portfolio strategies.',
    features: [
      'Real-time rank updates based on simulated alpha generation',
      'Inspect public allocations of top ranked players',
      'Tiered divisions: Bronze, Silver, Gold, Platinum, Grandmaster',
      'Seasonal reset rewards and commemorative trophies',
    ],
    tone: 'violet',
  },
  achievements: {
    title: 'Achievements & Badges',
    subtitle: 'Milestone Progression Gallery',
    description:
      'Browse through all 48 unlockable achievements across Portfolio Construction, Market Endurance, Arena Domination, and Strategy Mastery.',
    features: [
      'Comprehensive tier tracking from Novice to Grandmaster Strategist',
      'Hidden easter egg achievements for unconventional strategies',
      'NFT-ready onchain trophy preview for future testnet minting',
      'Permanent XP multipliers tied to unlocked badge collections',
    ],
    tone: 'cyan',
  },
  profile: {
    title: 'Strategist Profile',
    subtitle: 'Player Identity & Historical Records',
    description:
      'Customize your strategist identity, review detailed simulation analytics, inspect past match histories, and configure personal preferences.',
    features: [
      'Lifetime win-loss ratios and average simulated Sharpe score',
      'Historical allocation ledger and round performance replay',
      'Custom avatar frames and title unlocks',
      'Connect external wallets (ready for Phase 3 onchain integration)',
    ],
    tone: 'blue',
  },
  settings: {
    title: 'Terminal Settings',
    subtitle: 'Preferences & Audio-Visual Controls',
    description:
      'Configure visual themes, scanline intensities, sound effect volumes, and simulation data update frequencies for your terminal.',
    features: [
      'Cinematic shader and motion effects toggle',
      'Notification triggers and simulated price alert thresholds',
      'Network RPC and preview environment preferences',
      'Data cache management and demo reset controls',
    ],
    tone: 'amber',
  },
}

export function ComingSoonView({ tabId, onReturnToDashboard }: ComingSoonViewProps) {
  const item = SIDEBAR_ITEMS.find((s) => s.id === tabId)
  const meta = TAB_METADATA[tabId] || {
    title: item?.label || 'Module',
    subtitle: 'Under Development',
    description: 'This section is currently being forged for Phase 3.',
    features: ['Real-time execution', 'Interactive analytics', 'Phase 3 integration'],
    tone: 'cyan' as const,
  }

  const Icon = item?.icon || Layers

  return (
    <div className="holo relative overflow-hidden rounded-2xl border border-white/10 p-6 sm:p-10 lg:p-12 shadow-card">
      {/* Background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-cyan-400/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 -bottom-20 h-80 w-80 rounded-full bg-violet-quest/15 blur-3xl"
      />

      <div className="relative z-10 max-w-2xl">
        {/* Navigation back button */}
        <button
          type="button"
          onClick={onReturnToDashboard}
          className="group inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-muted hover:text-cyan-300 transition-colors mb-6"
        >
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          <span>Back to Main Dashboard</span>
        </button>

        {/* Header with Icon */}
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-gradient-to-tr from-night-950 to-night-800 text-cyan-300 shadow-[0_0_20px_rgba(56,189,248,0.3)]">
            <Icon className="h-7 w-7" />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <Badge tone={meta.tone}>{meta.title}</Badge>
              <Badge tone="amber">
                <Clock className="h-3 w-3 mr-1" />
                Phase 3 Gameplay
              </Badge>
            </div>
            <h1 className="display mt-1 text-2xl font-bold uppercase text-white sm:text-3xl">
              {meta.subtitle}
            </h1>
          </div>
        </div>

        {/* Description */}
        <p className="mt-5 text-sm sm:text-base text-ink-2 leading-relaxed">
          {meta.description}
        </p>

        {/* Feature roadmap cards */}
        <div className="mt-8 rounded-xl border border-white/10 bg-night-950/70 p-5">
          <h2 className="display text-xs font-bold uppercase tracking-wider text-cyan-200 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-cyan-300" />
            Upcoming Module Capabilities
          </h2>
          <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 text-xs text-ink-2">
            {meta.features.map((feat) => (
              <li key={feat} className="flex items-start gap-2.5">
                <span className="h-1.5 w-1.5 mt-1.5 shrink-0 rounded-full bg-cyan-400 shadow-[0_0_6px_rgba(34,211,238,0.9)]" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Action button */}
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Button onClick={onReturnToDashboard}>
            <ArrowLeft className="h-4 w-4" />
            Return to Dashboard
          </Button>

          <span className="mono text-xs text-ink-muted flex items-center gap-1.5">
            <Construction className="h-4 w-4 text-amber-300" />
            Feature planned for Phase 3 expansion
          </span>
        </div>
      </div>
    </div>
  )
}
