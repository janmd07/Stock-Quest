export type ChallengeCategory = 'trading' | 'portfolio' | 'strategy'
export type ChallengeDifficulty = 'Beginner' | 'Intermediate' | 'Advanced'
export type ChallengeStatus = 'AVAILABLE' | 'ACTIVE' | 'COMPLETED' | 'FULL'

export interface CommunityChallenge {
  id: string
  title: string
  subtitle?: string
  description: string
  category: ChallengeCategory
  difficulty: ChallengeDifficulty
  creator: {
    name: string
    isUser: boolean
    badge?: string
  }
  startingBankroll: number
  durationMinutes: number
  targetProfitPercent: number
  maxDrawdownPercent: number
  minTradesRequired: number
  xpReward: number
  participantsCount: number
  maxParticipants?: number
  createdAt: number
  isFeatured?: boolean
  isDemo?: boolean
}

export interface ChallengeParticipation {
  challengeId: string
  status: 'ACTIVE' | 'COMPLETED' | 'FAILED' | 'ABANDONED'
  joinedAt: number
  completedAt?: number
  startingBalance: number
  currentEquity: number
  peakEquity: number
  returnPct: number
  tradesCount: number
  drawdownPct: number
  claimedXP: boolean
  failureReason?: string
}

export type CommunityActivityType =
  | 'challenge_created'
  | 'challenge_joined'
  | 'challenge_completed'
  | 'achievement_unlocked'
  | 'reward_claimed'

export interface CommunityActivityItem {
  id: string
  type: CommunityActivityType
  title: string
  description: string
  timestamp: number
  xpGained?: number
  tone: 'cyan' | 'blue' | 'violet' | 'amber'
  isUser: boolean
}

export interface UserProfileData {
  username: string
  displayName: string
  title: string
  bio: string
  avatarId: string
  level: number
  joinedDate: string
  winStreak: number
}

export type LeaderboardCategory = 'overall_xp' | 'trading_pnl' | 'strategy_score' | 'portfolio_score' | 'challenge_wins'
export type LeaderboardTimeframe = 'global' | 'weekly' | 'monthly'

export interface LeaderboardEntry {
  rank: number
  name: string
  isUser: boolean
  level: number
  xp: number
  primaryMetricLabel: string
  primaryMetricValue: string
  badgeTone: 'cyan' | 'blue' | 'violet' | 'amber'
  movement: 'up' | 'down' | 'same'
  movementAmount?: number
}
