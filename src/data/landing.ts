import { Compass, FlaskConical, Layers, Swords, Target, Trophy, type LucideIcon } from 'lucide-react'

export interface NavItem {
  label: string
  /** In-page anchor today; swap for a route path when future pages exist. */
  href: string
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '#home' },
  { label: 'Game Modes', href: '#game-modes' },
  { label: 'How It Works', href: '#how-it-works' },
  { label: 'Leaderboard', href: '#leaderboard' },
]

export type ModeTheme = 'blue' | 'violet' | 'cyan'

export interface GameMode {
  id: 'builder' | 'arena' | 'lab'
  index: string
  title: string
  kicker: string
  description: string
  points: string[]
  icon: LucideIcon
  theme: ModeTheme
}

export const GAME_MODES: GameMode[] = [
  {
    id: 'builder',
    index: '01',
    title: 'Portfolio Builder',
    kicker: 'Construct',
    description:
      'Build diversified virtual stock portfolios, manage allocations, and improve portfolio strategy.',
    points: ['Shape sector weights with virtual funds', 'See how balance and concentration change risk', 'Refine your build and compare versions'],
    icon: Layers,
    theme: 'blue',
  },
  {
    id: 'arena',
    index: '02',
    title: 'Trading Arena',
    kicker: 'Compete',
    description:
      'Compete in simulated trading challenges using virtual balances and track your performance.',
    points: ['Timed rounds with equal virtual starting balances', 'Track your run against other players', 'Learn from every outcome, win or lose'],
    icon: Swords,
    theme: 'violet',
  },
  {
    id: 'lab',
    index: '03',
    title: 'Strategy Lab',
    kicker: 'Discover',
    description:
      'Solve portfolio puzzles, complete missions, and improve your investing knowledge.',
    points: ['Mission chains that unlock step by step', 'Puzzles built around real portfolio concepts', 'Earn XP as your understanding grows'],
    icon: FlaskConical,
    theme: 'cyan',
  },
]

export interface Step {
  title: string
  description: string
  icon: LucideIcon
}

export const STEPS: Step[] = [
  {
    title: 'Choose Your Challenge',
    description: 'Pick a mode that fits your goals, from allocation puzzles to head-to-head simulated rounds.',
    icon: Compass,
  },
  {
    title: 'Build Your Strategy',
    description: 'Balance sectors, size positions, and manage risk with virtual funds. No real money involved.',
    icon: Target,
  },
  {
    title: 'Earn XP and Climb the Leaderboard',
    description: 'Turn smart decisions into experience points, level up, and rise through the ranks.',
    icon: Trophy,
  },
]

export interface SamplePlayer {
  rank: number
  name: string
  level: number
  xp: number
  change: number
  hue: 'blue' | 'violet' | 'cyan' | 'slate'
}

export const SAMPLE_PLAYERS: SamplePlayer[] = [
  { rank: 1, name: 'Sample Player A', level: 42, xp: 18420, change: 2, hue: 'violet' },
  { rank: 2, name: 'Sample Player B', level: 39, xp: 17110, change: 0, hue: 'blue' },
  { rank: 3, name: 'Sample Player C', level: 37, xp: 16540, change: 1, hue: 'cyan' },
  { rank: 4, name: 'Sample Player D', level: 33, xp: 14980, change: -1, hue: 'slate' },
  { rank: 5, name: 'Sample Player E', level: 31, xp: 13760, change: 3, hue: 'blue' },
]

export interface SampleHolding {
  symbol: string
  name: string
  weight: number
  change: number
}

/** Illustrative values for the hero graphic only. */
export const SAMPLE_HOLDINGS: SampleHolding[] = [
  { symbol: 'TECH', name: 'Technology', weight: 34, change: 1.8 },
  { symbol: 'HLTH', name: 'Healthcare', weight: 22, change: 0.6 },
  { symbol: 'FINL', name: 'Financials', weight: 18, change: -0.4 },
  { symbol: 'ENGY', name: 'Energy', weight: 14, change: 2.3 },
  { symbol: 'CONS', name: 'Consumer', weight: 12, change: -1.1 },
]

export const FOOTER_LINKS = {
  product: [
    { label: 'Game Modes', href: '#game-modes' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Leaderboard', href: '#leaderboard' },
    { label: 'Networks', href: '#networks' },
  ],
  resources: [
    { label: 'Documentation (coming soon)', href: '#' },
    { label: 'Learning Guides (coming soon)', href: '#' },
    { label: 'Community Rules (coming soon)', href: '#' },
  ],
  social: [
    { label: 'X / Twitter', href: '#' },
    { label: 'Discord', href: '#' },
    { label: 'GitHub', href: '#' },
  ],
}
