import { STRATEGY_MISSIONS } from '@/lib/lab/missionsData'

// Storage Keys
const CLAIMED_REWARDS_KEY = 'stockquest_claimed_rewards_v1'
const COMMUNITY_CLAIMED_XP_KEY = 'stockquest_community_claimed_xp_v1'
const BASE_PROFILE_XP = 2340 // Starting Level 7 Strategist demo XP

export interface RewardMilestone {
  id: string
  title: string
  category: 'beginner' | 'trading' | 'strategy' | 'community' | 'streak'
  description: string
  xpReward: number
  unlocked: boolean
  claimed: boolean
  progress: number // 0-100
  metricLabel: string
}

/**
 * Loads all claimed reward IDs across the platform.
 */
export function loadClaimedRewardIds(): string[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(CLAIMED_REWARDS_KEY)
    if (!raw) return []
    const list = JSON.parse(raw)
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

/**
 * Claims a specific reward by unique ID with strict single-claim validation.
 * Returns true if claimed for the first time, false if already claimed or invalid.
 */
export function claimReward(rewardId: string): boolean {
  if (typeof window === 'undefined') return false
  if (!rewardId || typeof rewardId !== 'string') return false

  try {
    const current = loadClaimedRewardIds()
    if (current.includes(rewardId)) {
      return false // Duplicate claim attempt rejected
    }
    const updated = [...current, rewardId]
    localStorage.setItem(CLAIMED_REWARDS_KEY, JSON.stringify(updated))
    return true
  } catch (err) {
    console.error('Failed to claim reward', err)
    return false
  }
}

/**
 * Checks if a reward ID is already claimed.
 */
export function isRewardClaimed(rewardId: string): boolean {
  const claimed = loadClaimedRewardIds()
  return claimed.includes(rewardId)
}

/**
 * Loads claimed Community Challenge XP IDs.
 */
export function loadCommunityClaimedXP(): string[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(COMMUNITY_CLAIMED_XP_KEY)
    if (!raw) return []
    const list = JSON.parse(raw)
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

/**
 * Records completion XP claim for a community challenge.
 */
export function markCommunityXPClaimed(challengeId: string): boolean {
  if (typeof window === 'undefined') return false
  try {
    const current = loadCommunityClaimedXP()
    if (current.includes(challengeId)) return false
    const updated = [...current, challengeId]
    localStorage.setItem(COMMUNITY_CLAIMED_XP_KEY, JSON.stringify(updated))
    return true
  } catch {
    return false
  }
}

/**
 * Centralized XP Aggregation across Phase 3, 4, 5, and 6.
 * Single source of truth for total player XP and level calculations.
 */
export function calculateTotalPlayerXP(): {
  baseXP: number
  portfolioXP: number
  arenaXP: number
  labXP: number
  communityXP: number
  milestonesXP: number
  totalXP: number
  level: number
  xpCurrentLevel: number
  xpNextLevel: number
  progressPct: number
} {
  if (typeof window === 'undefined') {
    return {
      baseXP: BASE_PROFILE_XP,
      portfolioXP: 0,
      arenaXP: 0,
      labXP: 0,
      communityXP: 0,
      milestonesXP: 0,
      totalXP: BASE_PROFILE_XP,
      level: 7,
      xpCurrentLevel: BASE_PROFILE_XP,
      xpNextLevel: 3000,
      progressPct: Math.round((2340 / 3000) * 100),
    }
  }

  // 1. Phase 3: Portfolios (+350 XP per portfolio)
  let portfolioXP = 0
  try {
    const raw = localStorage.getItem('stockquest_awarded_xp_portfolios_v1')
    const list = raw ? JSON.parse(raw) : []
    if (Array.isArray(list)) portfolioXP = list.length * 350
  } catch {
    portfolioXP = 0
  }

  // 2. Phase 4: Trading Arena Challenges
  let arenaXP = 0
  try {
    const raw = localStorage.getItem('stockquest_arena_claimed_challenge_xp_v1')
    const list = raw ? JSON.parse(raw) : []
    if (Array.isArray(list)) {
      if (list.includes('starter')) arenaXP += 250
      if (list.includes('momentum')) arenaXP += 450
      if (list.includes('risk')) arenaXP += 600
    }
  } catch {
    arenaXP = 0
  }

  // 3. Phase 5: Strategy Lab Missions & Honors
  let labXP = 0
  try {
    const rawMissions = localStorage.getItem('stockquest_lab_claimed_xp_v1')
    const missionIds = rawMissions ? JSON.parse(rawMissions) : []
    if (Array.isArray(missionIds)) {
      for (const mId of missionIds) {
        const m = STRATEGY_MISSIONS.find((item) => item.id === mId)
        if (m) labXP += m.xpReward
      }
    }

    const rawAchs = localStorage.getItem('stockquest_lab_achievements_v1')
    const achs = rawAchs ? JSON.parse(rawAchs) : []
    if (Array.isArray(achs)) {
      for (const a of achs) {
        if (a.unlocked && typeof a.xpReward === 'number') {
          labXP += a.xpReward
        }
      }
    }
  } catch {
    labXP = 0
  }

  // 4. Phase 6: Community Challenge Wins
  let communityXP = 0
  try {
    const rawComm = localStorage.getItem(COMMUNITY_CLAIMED_XP_KEY)
    const commIds = rawComm ? JSON.parse(rawComm) : []
    if (Array.isArray(commIds)) {
      // Each community challenge gives its configured XP (default 250 avg)
      communityXP = commIds.length * 250
    }
  } catch {
    communityXP = 0
  }

  // 5. Phase 6: Claimed Milestone Rewards
  let milestonesXP = 0
  try {
    const claimedRewards = loadClaimedRewardIds()
    // Define milestone values
    const MILESTONE_VALUES: Record<string, number> = {
      'ms-first-portfolio': 150,
      'ms-first-trade': 150,
      'ms-first-strategy': 150,
      'ms-first-community': 200,
      'ms-5-trades': 250,
      'ms-3-strategies': 300,
      'ms-community-creator': 350,
      'ms-streak-3': 200,
      'ms-streak-5': 400,
    }
    for (const id of claimedRewards) {
      if (MILESTONE_VALUES[id]) {
        milestonesXP += MILESTONE_VALUES[id]
      }
    }
  } catch {
    milestonesXP = 0
  }

  const totalXP = BASE_PROFILE_XP + portfolioXP + arenaXP + labXP + communityXP + milestonesXP

  // Dynamic Level Calculation
  // Level 7 starts at 2000 XP; each level requires 500 * (level - 2) XP
  const level = Math.max(7, Math.floor(totalXP / 450) + 2)
  const xpCurrentLevel = totalXP
  const xpNextLevel = (level - 1) * 450 + 500
  const progressPct = Math.min(100, Math.round(((totalXP % 500) / 500) * 100))

  return {
    baseXP: BASE_PROFILE_XP,
    portfolioXP,
    arenaXP,
    labXP,
    communityXP,
    milestonesXP,
    totalXP,
    level,
    xpCurrentLevel,
    xpNextLevel,
    progressPct,
  }
}

/**
 * Computes live milestone unlock status based on real saved application data.
 */
export function getLiveMilestones(): RewardMilestone[] {
  const claimedList = loadClaimedRewardIds()

  // Real local stats
  let portfoliosCount = 0
  let tradesCount = 0
  let labCount = 0
  let communityWins = 0
  let communityCreated = 0

  if (typeof window !== 'undefined') {
    try {
      const pRaw = localStorage.getItem('stockquest_saved_portfolios_v1')
      portfoliosCount = pRaw ? JSON.parse(pRaw).length : 0

      const tRaw = localStorage.getItem('stockquest_arena_trades_v1')
      tradesCount = tRaw ? JSON.parse(tRaw).length : 0

      const lRaw = localStorage.getItem('stockquest_lab_missions_v1')
      labCount = lRaw ? Object.keys(JSON.parse(lRaw)).length : 0

      const cRaw = localStorage.getItem(COMMUNITY_CLAIMED_XP_KEY)
      communityWins = cRaw ? JSON.parse(cRaw).length : 0

      const ccRaw = localStorage.getItem('stockquest_community_challenges_v1')
      if (ccRaw) {
        const list = JSON.parse(ccRaw)
        if (Array.isArray(list)) {
          communityCreated = list.filter((c: { creator?: { isUser?: boolean } }) => c.creator?.isUser).length
        }
      }
    } catch {
      // Ignore
    }
  }

  const MILESTONES: RewardMilestone[] = [
    {
      id: 'ms-first-portfolio',
      title: 'Maiden Allocation',
      category: 'beginner',
      description: 'Construct and finalize your very first virtual portfolio in Portfolio Builder.',
      xpReward: 150,
      unlocked: portfoliosCount >= 1,
      claimed: claimedList.includes('ms-first-portfolio'),
      progress: portfoliosCount >= 1 ? 100 : 0,
      metricLabel: `${Math.min(1, portfoliosCount)}/1 Portfolio`,
    },
    {
      id: 'ms-first-trade',
      title: 'First Market Execution',
      category: 'trading',
      description: 'Execute your inaugural simulated buy or sell order in the Trading Arena.',
      xpReward: 150,
      unlocked: tradesCount >= 1,
      claimed: claimedList.includes('ms-first-trade'),
      progress: tradesCount >= 1 ? 100 : 0,
      metricLabel: `${Math.min(1, tradesCount)}/1 Trade`,
    },
    {
      id: 'ms-5-trades',
      title: 'Active Market Operator',
      category: 'trading',
      description: 'Complete 5 verified simulated trades with disciplined risk controls.',
      xpReward: 250,
      unlocked: tradesCount >= 5,
      claimed: claimedList.includes('ms-5-trades'),
      progress: Math.min(100, Math.round((tradesCount / 5) * 100)),
      metricLabel: `${Math.min(5, tradesCount)}/5 Trades`,
    },
    {
      id: 'ms-first-strategy',
      title: 'Tactical Analyst',
      category: 'strategy',
      description: 'Solve your first financial strategy puzzle in the Strategy Lab.',
      xpReward: 150,
      unlocked: labCount >= 1,
      claimed: claimedList.includes('ms-first-strategy'),
      progress: labCount >= 1 ? 100 : 0,
      metricLabel: `${Math.min(1, labCount)}/1 Mission`,
    },
    {
      id: 'ms-3-strategies',
      title: 'Strategic Thinker',
      category: 'strategy',
      description: 'Complete at least 3 distinct Strategy Lab missions with verified passing scores.',
      xpReward: 300,
      unlocked: labCount >= 3,
      claimed: claimedList.includes('ms-3-strategies'),
      progress: Math.min(100, Math.round((labCount / 3) * 100)),
      metricLabel: `${Math.min(3, labCount)}/3 Missions`,
    },
    {
      id: 'ms-first-community',
      title: 'Community Entrant',
      category: 'community',
      description: 'Participate and complete your first Community Challenge round.',
      xpReward: 200,
      unlocked: communityWins >= 1,
      claimed: claimedList.includes('ms-first-community'),
      progress: communityWins >= 1 ? 100 : 0,
      metricLabel: `${Math.min(1, communityWins)}/1 Win`,
    },
    {
      id: 'ms-community-creator',
      title: 'Arena Architect',
      category: 'community',
      description: 'Design and publish a custom community challenge using the Challenge Creator.',
      xpReward: 350,
      unlocked: communityCreated >= 1,
      claimed: claimedList.includes('ms-community-creator'),
      progress: communityCreated >= 1 ? 100 : 0,
      metricLabel: `${Math.min(1, communityCreated)}/1 Challenge`,
    },
    {
      id: 'ms-streak-3',
      title: 'Consistent Tactician',
      category: 'streak',
      description: 'Maintain a 3-challenge simulation win streak without a drawdown breach.',
      xpReward: 200,
      unlocked: true, // Demo Strategist starts with a 5 win streak
      claimed: claimedList.includes('ms-streak-3'),
      progress: 100,
      metricLabel: '5/3 Win Streak (Active)',
    },
    {
      id: 'ms-streak-5',
      title: 'Master of Discipline',
      category: 'streak',
      description: 'Maintain a 5-challenge simulation win streak.',
      xpReward: 400,
      unlocked: true,
      claimed: claimedList.includes('ms-streak-5'),
      progress: 100,
      metricLabel: '5/5 Win Streak (Conquered)',
    },
  ]

  return MILESTONES
}
