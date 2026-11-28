import type {
  ChallengeParticipation,
  CommunityActivityItem,
  CommunityChallenge,
  UserProfileData,
} from './types'
import { markCommunityXPClaimed } from '@/lib/rewards/rewardEngine'

const CHALLENGES_KEY = 'stockquest_community_challenges_v1'
const PARTICIPATIONS_KEY = 'stockquest_community_participations_v1'
const ACTIVITY_KEY = 'stockquest_community_activity_v1'
const USER_PROFILE_KEY = 'stockquest_user_profile_v1'

export const INITIAL_COMMUNITY_CHALLENGES: CommunityChallenge[] = [
  {
    id: 'comm-quant-momentum',
    title: 'The AI Hardware Breakout Sprint',
    description:
      'Capitalize on semiconductor volatility. Achieve at least +5.0% return on high-beta tech equities while defending against a strict 6.0% maximum drawdown ceiling.',
    category: 'trading',
    difficulty: 'Intermediate',
    creator: {
      name: 'QuantumAlpha',
      isUser: false,
      badge: 'Algo Architect',
    },
    startingBankroll: 100_000,
    durationMinutes: 10,
    targetProfitPercent: 5.0,
    maxDrawdownPercent: 6.0,
    minTradesRequired: 5,
    xpReward: 350,
    participantsCount: 42,
    createdAt: Date.now() - 86400000 * 2,
    isFeatured: true,
    isDemo: true,
  },
  {
    id: 'comm-defensive-shield',
    title: 'Defensive Value Fortress',
    subtitle: 'Capital Preservation Under Stress',
    description:
      'Construct a bulletproof portfolio holding Healthcare, Financials, and Energy. Volatility must stay sub-10% with zero positions exceeding 25% single-stock weight.',
    category: 'portfolio',
    difficulty: 'Beginner',
    creator: {
      name: 'CyberSentinel',
      isUser: false,
      badge: 'Risk Arbiter',
    },
    startingBankroll: 100_000,
    durationMinutes: 15,
    targetProfitPercent: 3.0,
    maxDrawdownPercent: 4.0,
    minTradesRequired: 3,
    xpReward: 250,
    participantsCount: 68,
    createdAt: Date.now() - 86400000 * 3,
    isFeatured: true,
    isDemo: true,
  },
  {
    id: 'comm-macro-stagflation',
    title: 'Stagflation Shockwave Gauntlet',
    description:
      'Simulate an aggressive energy price spike and supply contraction. Pivot out of margin-compressed cyclicals into cash and commodity hedges.',
    category: 'strategy',
    difficulty: 'Advanced',
    creator: {
      name: 'MacroValkyrie',
      isUser: false,
      badge: 'Global Strategist',
    },
    startingBankroll: 150_000,
    durationMinutes: 20,
    targetProfitPercent: 6.0,
    maxDrawdownPercent: 4.5,
    minTradesRequired: 4,
    xpReward: 500,
    participantsCount: 29,
    createdAt: Date.now() - 86400000 * 4,
    isFeatured: false,
    isDemo: true,
  },
  {
    id: 'comm-micro-scalper',
    title: 'Precision Micro-Scalper Sprint',
    description:
      'A rapid-fire tactical round requiring at least 8 disciplined executions while keeping equity drawdown strictly within 3.0%.',
    category: 'trading',
    difficulty: 'Advanced',
    creator: {
      name: 'FluxTrader',
      isUser: false,
      badge: 'Speed Arbitrage',
    },
    startingBankroll: 50_000,
    durationMinutes: 5,
    targetProfitPercent: 4.0,
    maxDrawdownPercent: 3.0,
    minTradesRequired: 8,
    xpReward: 500,
    participantsCount: 19,
    createdAt: Date.now() - 86400000 * 5,
    isFeatured: false,
    isDemo: true,
  },
  {
    id: 'comm-balanced-endowment',
    title: 'The Permanent Endowment Allocation',
    description:
      'Design a balanced 5-sector portfolio with low cross-asset covariance and achieve a transparent Diversification Score ≥ 85.',
    category: 'portfolio',
    difficulty: 'Intermediate',
    creator: {
      name: 'HorizonFiduciary',
      isUser: false,
      badge: 'Asset Allocator',
    },
    startingBankroll: 100_000,
    durationMinutes: 15,
    targetProfitPercent: 3.5,
    maxDrawdownPercent: 5.0,
    minTradesRequired: 5,
    xpReward: 350,
    participantsCount: 54,
    createdAt: Date.now() - 86400000 * 6,
    isFeatured: false,
    isDemo: true,
  },
]

export const DEFAULT_USER_PROFILE: UserProfileData = {
  username: 'DemoStrategist',
  displayName: 'Demo Strategist',
  title: 'Level 7 — Strategist',
  bio: 'Simulating multi-sector asset allocations and momentum scalping across testnet market regimes.',
  avatarId: 'avatar-1',
  level: 7,
  joinedDate: 'November 2026',
  winStreak: 5,
}

export const INITIAL_ACTIVITY_FEED: CommunityActivityItem[] = [
  {
    id: 'act-init-1',
    type: 'challenge_created',
    title: 'New Community Challenge Published',
    description: 'QuantumAlpha launched "The AI Hardware Breakout Sprint".',
    timestamp: Date.now() - 3600000 * 4,
    tone: 'cyan',
    isUser: false,
  },
  {
    id: 'act-init-2',
    type: 'achievement_unlocked',
    title: 'Milestone Unlocked by DemoStrategist',
    description: 'Unlocked "First Strategy Mission" in Strategy Lab (+150 XP).',
    timestamp: Date.now() - 3600000 * 12,
    xpGained: 150,
    tone: 'violet',
    isUser: true,
  },
  {
    id: 'act-init-3',
    type: 'challenge_completed',
    title: 'Challenge Conquered',
    description: 'CyberSentinel completed "Defensive Value Fortress" (+250 XP).',
    timestamp: Date.now() - 3600000 * 18,
    xpGained: 250,
    tone: 'blue',
    isUser: false,
  },
]

/**
 * Loads all community challenges (seed challenges + user created ones).
 */
export function loadCommunityChallenges(): CommunityChallenge[] {
  if (typeof window === 'undefined') return INITIAL_COMMUNITY_CHALLENGES
  try {
    const raw = localStorage.getItem(CHALLENGES_KEY)
    if (!raw) {
      localStorage.setItem(CHALLENGES_KEY, JSON.stringify(INITIAL_COMMUNITY_CHALLENGES))
      return INITIAL_COMMUNITY_CHALLENGES
    }
    const parsed: CommunityChallenge[] = JSON.parse(raw)
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return INITIAL_COMMUNITY_CHALLENGES
    }
    return parsed
  } catch {
    return INITIAL_COMMUNITY_CHALLENGES
  }
}

/**
 * Saves a new community challenge.
 */
export function saveCommunityChallenge(challenge: CommunityChallenge): CommunityChallenge[] {
  const current = loadCommunityChallenges()
  const updated = [challenge, ...current]
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(CHALLENGES_KEY, JSON.stringify(updated))
      recordActivityEvent({
        type: 'challenge_created',
        title: 'Community Challenge Published',
        description: `You published "${challenge.title}" (+${challenge.xpReward} XP pool).`,
        tone: 'amber',
        isUser: true,
      })
    } catch (err) {
      console.error('Failed to save community challenge', err)
    }
  }
  return updated
}

/**
 * Loads user participation records.
 */
export function loadUserParticipations(): Record<string, ChallengeParticipation> {
  if (typeof window === 'undefined') return {}
  try {
    const raw = localStorage.getItem(PARTICIPATIONS_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return typeof parsed === 'object' && parsed !== null ? parsed : {}
  } catch {
    return {}
  }
}

/**
 * Enrolls the user into a community challenge.
 */
export function joinChallenge(challenge: CommunityChallenge): {
  success: boolean
  error?: string
  participation?: ChallengeParticipation
} {
  const currentParticipations = loadUserParticipations()
  const existing = currentParticipations[challenge.id]

  if (existing && existing.status === 'ACTIVE') {
    return { success: false, error: 'You are already actively participating in this challenge.' }
  }

  const newParticipation: ChallengeParticipation = {
    challengeId: challenge.id,
    status: 'ACTIVE',
    joinedAt: Date.now(),
    startingBalance: challenge.startingBankroll,
    currentEquity: challenge.startingBankroll,
    peakEquity: challenge.startingBankroll,
    returnPct: 0.0,
    tradesCount: 0,
    drawdownPct: 0.0,
    claimedXP: false,
  }

  currentParticipations[challenge.id] = newParticipation

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(PARTICIPATIONS_KEY, JSON.stringify(currentParticipations))

      // Increment participant count in challenge
      const allChallenges = loadCommunityChallenges()
      const updated = allChallenges.map((c) =>
        c.id === challenge.id ? { ...c, participantsCount: c.participantsCount + 1 } : c,
      )
      localStorage.setItem(CHALLENGES_KEY, JSON.stringify(updated))

      recordActivityEvent({
        type: 'challenge_joined',
        title: 'Enrolled in Challenge',
        description: `Joined "${challenge.title}" with $${challenge.startingBankroll.toLocaleString()} bankroll.`,
        tone: 'cyan',
        isUser: true,
      })
    } catch (err) {
      console.error('Failed to join challenge', err)
    }
  }

  return { success: true, participation: newParticipation }
}

/**
 * Leaves / abandons an active challenge.
 */
export function leaveChallenge(challengeId: string): boolean {
  const current = loadUserParticipations()
  const p = current[challengeId]
  if (!p || p.status !== 'ACTIVE') return false

  current[challengeId] = {
    ...p,
    status: 'ABANDONED',
    completedAt: Date.now(),
  }

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(PARTICIPATIONS_KEY, JSON.stringify(current))
    } catch {
      return false
    }
  }

  return true
}

/**
 * Concludes a participation session (WON or FAILED).
 */
export function completeChallengeParticipation(
  challenge: CommunityChallenge,
  success: boolean,
  finalEquity: number,
  returnPct: number,
  failureReason?: string,
): { participation: ChallengeParticipation; xpAwarded: boolean } {
  const current = loadUserParticipations()
  const p = current[challenge.id] || {
    challengeId: challenge.id,
    status: 'ACTIVE',
    joinedAt: Date.now(),
    startingBalance: challenge.startingBankroll,
    currentEquity: finalEquity,
    peakEquity: Math.max(challenge.startingBankroll, finalEquity),
    returnPct,
    tradesCount: 1,
    drawdownPct: 0,
    claimedXP: false,
  }

  let xpAwarded = false
  if (success && !p.claimedXP) {
    xpAwarded = markCommunityXPClaimed(challenge.id)
  }

  const updatedParticipation: ChallengeParticipation = {
    ...p,
    status: success ? 'COMPLETED' : 'FAILED',
    completedAt: Date.now(),
    currentEquity: finalEquity,
    returnPct,
    failureReason,
    claimedXP: success ? true : p.claimedXP,
  }

  current[challenge.id] = updatedParticipation

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(PARTICIPATIONS_KEY, JSON.stringify(current))

      if (success) {
        recordActivityEvent({
          type: 'challenge_completed',
          title: 'Challenge Conquered!',
          description: `Conquered "${challenge.title}" with +${returnPct}% return (+${challenge.xpReward} XP).`,
          xpGained: challenge.xpReward,
          tone: 'gain' as unknown as 'cyan',
          isUser: true,
        })
      }
    } catch {
      // Ignore
    }
  }

  return { participation: updatedParticipation, xpAwarded }
}

/**
 * Loads recent activity feed.
 */
export function loadCommunityActivityFeed(): CommunityActivityItem[] {
  if (typeof window === 'undefined') return INITIAL_ACTIVITY_FEED
  try {
    const raw = localStorage.getItem(ACTIVITY_KEY)
    if (!raw) return INITIAL_ACTIVITY_FEED
    const list = JSON.parse(raw)
    return Array.isArray(list) ? list : INITIAL_ACTIVITY_FEED
  } catch {
    return INITIAL_ACTIVITY_FEED
  }
}

/**
 * Records an activity item in the feed.
 */
export function recordActivityEvent(
  event: Omit<CommunityActivityItem, 'id' | 'timestamp'>,
): CommunityActivityItem[] {
  const current = loadCommunityActivityFeed()
  const newItem: CommunityActivityItem = {
    ...event,
    id: `act-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    timestamp: Date.now(),
  }
  const updated = [newItem, ...current].slice(0, 50)
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(ACTIVITY_KEY, JSON.stringify(updated))
    } catch {
      // Ignore
    }
  }
  return updated
}

/**
 * Loads the user profile customization.
 */
export function loadUserProfile(): UserProfileData {
  if (typeof window === 'undefined') return DEFAULT_USER_PROFILE
  try {
    const raw = localStorage.getItem(USER_PROFILE_KEY)
    if (!raw) return DEFAULT_USER_PROFILE
    const parsed = JSON.parse(raw)
    return { ...DEFAULT_USER_PROFILE, ...parsed }
  } catch {
    return DEFAULT_USER_PROFILE
  }
}

/**
 * Saves user profile updates.
 */
export function saveUserProfile(data: Partial<UserProfileData>): UserProfileData {
  const current = loadUserProfile()
  const updated = { ...current, ...data }
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(USER_PROFILE_KEY, JSON.stringify(updated))
    } catch {
      // Ignore
    }
  }
  return updated
}
