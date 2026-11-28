export interface PlayerProfile {
  username: string
  title: string
  level: number
  xpCurrent: number
  xpNextLevel: number
  rank: string
  rankTier: string
  status: string
  joinedSeason: string
  winStreak: number
  simulationDisclaimer: string
}

export interface DashboardStats {
  virtualBalance: number
  virtualBalanceChange: number
  totalPortfolioValue: number
  portfolioValueChange: number
  simulatedPerformance: number
  simulatedAlpha: string
  completedChallenges: number
  totalChallenges: number
  winStreak: number
  activeSimulations: number
  disclaimer: string
}

export interface AchievementItem {
  id: string
  title: string
  description: string
  unlocked: boolean
  unlockedAt?: string
  category: 'Milestone' | 'Strategy' | 'Exploration' | 'Arena'
  xpReward: number
  progress: number
  currentCount?: number
  targetCount?: number
  iconName: 'Layers' | 'ShieldCheck' | 'Compass' | 'Swords' | 'Trophy'
}

export interface ActivityItem {
  id: string
  type: 'challenge' | 'achievement' | 'xp' | 'arena'
  title: string
  description: string
  xpGained: number | null
  time: string
  badge: string
  tone: 'blue' | 'cyan' | 'violet' | 'amber'
}

export interface FeaturedChallengeItem {
  id: string
  title: string
  subtitle: string
  difficulty: 'Novice' | 'Intermediate' | 'Advanced'
  xpReward: number
  estimatedTime: string
  summary: string
  details: string
  prerequisites: string
  tone: 'blue' | 'violet' | 'cyan'
  status: 'Ready to Practice' | 'Available' | 'Locked'
}

export interface NotificationItem {
  id: string
  title: string
  message: string
  time: string
  read: boolean
  type: 'performance' | 'challenge' | 'rank' | 'system'
}

export interface NetworkOption {
  id: string
  name: string
  chainId: number
  badge: string
  status: string
  description: string
  symbol: string
}

export const DEMO_PLAYER_PROFILE: PlayerProfile = {
  username: 'DemoStrategist',
  title: 'Level 7 — Strategist',
  level: 7,
  xpCurrent: 2340,
  xpNextLevel: 3000,
  rank: 'Demo Rank',
  rankTier: '#42 Simulated Global',
  status: 'Active in Virtual Allocation Sprint // Simulating Tech & Energy rebalance',
  joinedSeason: 'Alpha Season (Simulated)',
  winStreak: 5,
  simulationDisclaimer: 'Sample data // Simulation profile only',
}

export const DEMO_STATS: DashboardStats = {
  virtualBalance: 128420.0,
  virtualBalanceChange: 12.4,
  totalPortfolioValue: 142680.0,
  portfolioValueChange: 14.2,
  simulatedPerformance: 14.2,
  simulatedAlpha: '+3.8%',
  completedChallenges: 18,
  totalChallenges: 24,
  winStreak: 5,
  activeSimulations: 3,
  disclaimer: 'Simulated metrics only. No real funds, real trading, or financial advice.',
}

export interface PerformancePoint {
  day: string
  value: number
  benchmark: number
}

export const PERFORMANCE_SERIES_30D: PerformancePoint[] = [
  { day: 'Day 1', value: 100000, benchmark: 100000 },
  { day: 'Day 4', value: 103200, benchmark: 101100 },
  { day: 'Day 8', value: 101800, benchmark: 99800 },
  { day: 'Day 12', value: 107400, benchmark: 102400 },
  { day: 'Day 16', value: 112900, benchmark: 104200 },
  { day: 'Day 20', value: 110500, benchmark: 103800 },
  { day: 'Day 24', value: 121300, benchmark: 106500 },
  { day: 'Day 28', value: 124800, benchmark: 107900 },
  { day: 'Day 30', value: 128420, benchmark: 109200 },
]

export const PERFORMANCE_SERIES_7D: PerformancePoint[] = [
  { day: 'Mon', value: 121300, benchmark: 106500 },
  { day: 'Tue', value: 122400, benchmark: 106900 },
  { day: 'Wed', value: 120900, benchmark: 106200 },
  { day: 'Thu', value: 124100, benchmark: 107100 },
  { day: 'Fri', value: 124800, benchmark: 107900 },
  { day: 'Sat', value: 126900, benchmark: 108500 },
  { day: 'Sun', value: 128420, benchmark: 109200 },
]

export const DEMO_ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'first-portfolio',
    title: 'First Portfolio',
    description: 'Constructed your maiden 5-asset virtual allocation in Portfolio Builder.',
    unlocked: true,
    unlockedAt: '2 days ago',
    category: 'Milestone',
    xpReward: 150,
    progress: 100,
    iconName: 'Layers',
  },
  {
    id: 'risk-manager',
    title: 'Risk Manager',
    description: 'Maintained simulated portfolio volatility under 12% across 3 market cycles.',
    unlocked: true,
    unlockedAt: 'Yesterday',
    category: 'Strategy',
    xpReward: 300,
    progress: 100,
    iconName: 'ShieldCheck',
  },
  {
    id: 'market-explorer',
    title: 'Market Explorer',
    description: 'Tested 3 distinct sector rotation strategies in Strategy Lab.',
    unlocked: true,
    unlockedAt: '3 hours ago',
    category: 'Exploration',
    xpReward: 200,
    progress: 100,
    iconName: 'Compass',
  },
  {
    id: 'challenge-master',
    title: 'Challenge Master',
    description: 'Complete 10 Trading Arena simulation rounds against virtual benchmark opponents.',
    unlocked: false,
    category: 'Arena',
    xpReward: 500,
    progress: 60,
    currentCount: 6,
    targetCount: 10,
    iconName: 'Swords',
  },
]

export const DEMO_ACTIVITIES: ActivityItem[] = [
  {
    id: 'act-1',
    type: 'challenge',
    title: 'Completed Portfolio Mission',
    description: 'Executed defensive Tech & Clean Energy simulated rebalance with low tracking error.',
    xpGained: 250,
    time: '25m ago',
    badge: 'Mission Passed',
    tone: 'blue',
  },
  {
    id: 'act-2',
    type: 'xp',
    title: 'Earned XP',
    description: 'Completed Strategy Lab exercise: "Beta Weighting in Volatile Regimes".',
    xpGained: 180,
    time: '2h ago',
    badge: '+180 XP',
    tone: 'violet',
  },
  {
    id: 'act-3',
    type: 'achievement',
    title: 'Unlocked Achievement',
    description: 'Received "Market Explorer" badge for evaluating 3 diversified asset classes.',
    xpGained: 200,
    time: '3h ago',
    badge: 'Unlocked',
    tone: 'cyan',
  },
  {
    id: 'act-4',
    type: 'arena',
    title: 'Joined Practice Challenge',
    description: 'Enrolled in Weekly Simulation Arena Sprint #14 with $100k demo bankroll.',
    xpGained: null,
    time: '1d ago',
    badge: 'Arena Active',
    tone: 'amber',
  },
]

export const DEMO_FEATURED_CHALLENGES: FeaturedChallengeItem[] = [
  {
    id: 'chal-1',
    title: 'Build Your First Portfolio',
    subtitle: 'Foundation Mission // Phase 3 Teaser',
    difficulty: 'Novice',
    xpReward: 300,
    estimatedTime: '15 min simulation',
    summary: 'Construct a balanced 4-asset portfolio across Technology, Clean Energy, and Healthcare with virtual funds.',
    details: 'Learn how asset weighting, sector diversity, and risk exposure work in a risk-free playground. You will test allocations against 12 historical mock market scenarios.',
    prerequisites: 'Open to all ranks',
    tone: 'blue',
    status: 'Ready to Practice',
  },
  {
    id: 'chal-2',
    title: 'Beat the Market (Simulation)',
    subtitle: 'Competitive Arena // Phase 3 Teaser',
    difficulty: 'Advanced',
    xpReward: 600,
    estimatedTime: '30 min simulation',
    summary: 'Outperform the simulated benchmark index over a 5-day simulated market cycle without exceeding 15% drawdown.',
    details: 'Face simulated macro events, earnings surprises, and interest rate spikes. Adapt position weights dynamically without letting portfolio drawdown surpass threshold limits.',
    prerequisites: 'Level 5+ Strategist',
    tone: 'violet',
    status: 'Available',
  },
  {
    id: 'chal-3',
    title: 'Master Portfolio Risk',
    subtitle: 'Tactical Puzzle // Phase 3 Teaser',
    difficulty: 'Intermediate',
    xpReward: 450,
    estimatedTime: '20 min simulation',
    summary: 'Hedge downside volatility during simulated market shock events using dynamic sector reweighting.',
    details: 'Navigate simulated sudden market pullbacks. Utilize defensive sector allocations and cash reserves to minimize volatility and maintain optimal Sharpe ratio.',
    prerequisites: 'Completed First Portfolio',
    tone: 'cyan',
    status: 'Ready to Practice',
  },
]

export const DEMO_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Simulated Portfolio Alert',
    message: 'Your virtual Tech & Energy allocation gained +3.4% during the latest mock market session.',
    time: '10m ago',
    read: false,
    type: 'performance',
  },
  {
    id: 'notif-2',
    title: 'New Challenge Unlocked',
    message: '"Master Portfolio Risk" is available to preview in the Strategy Lab section.',
    time: '1h ago',
    read: false,
    type: 'challenge',
  },
  {
    id: 'notif-3',
    title: 'Demo Rank Updated',
    message: 'You advanced to Demo Rank #42 in the simulation community ranking.',
    time: '4h ago',
    read: true,
    type: 'rank',
  },
]

export const AVAILABLE_NETWORKS: NetworkOption[] = [
  {
    id: 'base-sepolia',
    name: 'Base Sepolia',
    chainId: 84532,
    badge: 'Testnet (Preview)',
    status: 'Ready for Integration',
    description: 'Ethereum L2 Testnet preview for future smart contract execution.',
    symbol: 'ETH',
  },
  {
    id: 'arc-testnet',
    name: 'Arc Testnet',
    chainId: 5042002,
    badge: 'Arc Network (Preview)',
    status: 'Ready for Integration',
    description: 'High-speed testnet environment for next-generation onchain quests.',
    symbol: 'USDC',
  },
]
