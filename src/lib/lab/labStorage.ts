import type { CompletedMissionRecord, LabAchievement } from './types'
export type { CompletedMissionRecord, LabAchievement }

const COMPLETED_MISSIONS_KEY = 'stockquest_lab_missions_v1'
const CLAIMED_XP_KEY = 'stockquest_lab_claimed_xp_v1'
const LAB_ACHIEVEMENTS_KEY = 'stockquest_lab_achievements_v1'

export const INITIAL_LAB_ACHIEVEMENTS: LabAchievement[] = [
  {
    id: 'first-strategy-mission',
    title: 'First Strategy Mission',
    description: 'Complete your inaugural financial strategy puzzle in the Strategy Lab.',
    iconName: 'FlaskConical',
    xpReward: 150,
    unlocked: false,
    progress: 0,
  },
  {
    id: 'portfolio-rescuer',
    title: 'Portfolio Rescuer',
    description: 'Successfully rebalance and rescue an overexposed or unbalanced portfolio.',
    iconName: 'ShieldAlert',
    xpReward: 250,
    unlocked: false,
    progress: 0,
  },
  {
    id: 'risk-detective',
    title: 'Risk Detective',
    description: 'Accurately uncover a hidden correlation blindspot or concentration risk.',
    iconName: 'Search',
    xpReward: 250,
    unlocked: false,
    progress: 0,
  },
  {
    id: 'crisis-commander',
    title: 'Crisis Commander',
    description: 'Survive a severe simulated market shock and protect virtual capital.',
    iconName: 'Flame',
    xpReward: 300,
    unlocked: false,
    progress: 0,
  },
  {
    id: 'strategy-master',
    title: 'Strategy Master',
    description: 'Complete at least 5 different Strategy Lab missions with an A or S rank.',
    iconName: 'Trophy',
    xpReward: 500,
    unlocked: false,
    progress: 0,
  },
]

/**
 * Loads list of completed mission records.
 */
export function loadCompletedMissions(): Record<string, CompletedMissionRecord> {
  if (typeof window === 'undefined') return {}
  try {
    const raw = localStorage.getItem(COMPLETED_MISSIONS_KEY)
    if (!raw) return {}
    const parsed = JSON.parse(raw)
    return typeof parsed === 'object' && parsed !== null ? parsed : {}
  } catch {
    return {}
  }
}

/**
 * Saves or updates a completed mission record.
 */
export function recordMissionCompletion(
  missionId: string,
  score: number,
  tier: 'S' | 'A' | 'B',
): Record<string, CompletedMissionRecord> {
  const current = loadCompletedMissions()
  const existing = current[missionId]

  const updatedRecord: CompletedMissionRecord = {
    missionId,
    completedAt: Date.now(),
    score: existing ? Math.max(existing.score, score) : score,
    tier: existing && existing.tier === 'S' ? 'S' : tier,
    replaysCount: existing ? existing.replaysCount + 1 : 1,
  }

  current[missionId] = updatedRecord

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(COMPLETED_MISSIONS_KEY, JSON.stringify(current))
    } catch (err) {
      console.error('Failed to save completed mission record', err)
    }
  }

  return current
}

/**
 * Checks if XP has already been awarded for a given mission ID.
 */
export function hasClaimedMissionXP(missionId: string): boolean {
  if (typeof window === 'undefined') return false
  try {
    const raw = localStorage.getItem(CLAIMED_XP_KEY)
    if (!raw) return false
    const list: string[] = JSON.parse(raw)
    return Array.isArray(list) && list.includes(missionId)
  } catch {
    return false
  }
}

/**
 * Marks that completion XP has been awarded for a mission ID.
 * Returns true if this is the first time claimed, false if already claimed.
 */
export function markMissionXPClaimed(missionId: string): boolean {
  if (typeof window === 'undefined') return false
  try {
    const raw = localStorage.getItem(CLAIMED_XP_KEY)
    const list: string[] = raw ? JSON.parse(raw) : []
    if (!list.includes(missionId)) {
      list.push(missionId)
      localStorage.setItem(CLAIMED_XP_KEY, JSON.stringify(list))
      return true
    }
    return false
  } catch {
    return false
  }
}

/**
 * Loads all claimed mission XP IDs.
 */
export function loadAllClaimedMissionXP(): string[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(CLAIMED_XP_KEY)
    if (!raw) return []
    const list = JSON.parse(raw)
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

/**
 * Loads Strategy Lab achievements.
 */
export function loadLabAchievements(): LabAchievement[] {
  if (typeof window === 'undefined') return INITIAL_LAB_ACHIEVEMENTS
  try {
    const raw = localStorage.getItem(LAB_ACHIEVEMENTS_KEY)
    if (!raw) return INITIAL_LAB_ACHIEVEMENTS
    const parsed: LabAchievement[] = JSON.parse(raw)
    if (!Array.isArray(parsed)) return INITIAL_LAB_ACHIEVEMENTS

    // Merge in any missing achievements
    return INITIAL_LAB_ACHIEVEMENTS.map((initAch) => {
      const match = parsed.find((p) => p.id === initAch.id)
      return match || initAch
    })
  } catch {
    return INITIAL_LAB_ACHIEVEMENTS
  }
}

/**
 * Updates achievement progression and checks for unlocks.
 */
export function evaluateLabAchievements(
  completedMap: Record<string, CompletedMissionRecord>,
): { achievements: LabAchievement[]; newlyUnlocked: LabAchievement[] } {
  const currentAchievements = loadLabAchievements()
  const completedList = Object.values(completedMap)
  const newlyUnlocked: LabAchievement[] = []

  const highRankCount = completedList.filter((m) => m.tier === 'S' || m.tier === 'A').length
  const completedCount = completedList.length

  const hasRescue = completedList.some((m) => m.missionId.startsWith('rescue-'))
  const hasDetective = completedList.some((m) => m.missionId.startsWith('detective-'))
  const hasCrisis = completedList.some((m) => m.missionId.startsWith('crisis-'))

  const updated = currentAchievements.map((ach) => {
    let nowUnlocked = ach.unlocked
    let progress = ach.progress

    if (ach.id === 'first-strategy-mission') {
      progress = completedCount > 0 ? 100 : 0
      nowUnlocked = completedCount > 0
    } else if (ach.id === 'portfolio-rescuer') {
      progress = hasRescue ? 100 : 0
      nowUnlocked = hasRescue
    } else if (ach.id === 'risk-detective') {
      progress = hasDetective ? 100 : 0
      nowUnlocked = hasDetective
    } else if (ach.id === 'crisis-commander') {
      progress = hasCrisis ? 100 : 0
      nowUnlocked = hasCrisis
    } else if (ach.id === 'strategy-master') {
      progress = Math.min(100, Math.round((highRankCount / 5) * 100))
      nowUnlocked = highRankCount >= 5
    }

    if (!ach.unlocked && nowUnlocked) {
      const unlockedItem = {
        ...ach,
        unlocked: true,
        progress: 100,
        unlockedAt: 'Just now',
      }
      newlyUnlocked.push(unlockedItem)
      return unlockedItem
    }

    return {
      ...ach,
      unlocked: nowUnlocked,
      progress,
    }
  })

  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(LAB_ACHIEVEMENTS_KEY, JSON.stringify(updated))
    } catch {
      // Ignore
    }
  }

  return {
    achievements: updated,
    newlyUnlocked,
  }
}
