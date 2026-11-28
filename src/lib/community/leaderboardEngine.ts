import type { LeaderboardCategory, LeaderboardEntry, LeaderboardTimeframe } from './types'
import { calculateTotalPlayerXP } from '@/lib/rewards/rewardEngine'
import { loadUserProfile } from './communityStorage'

// Base simulated competitors pool
const BASE_SIMULATED_COMPETITORS = [
  { name: 'QuantumAlpha', level: 12, xp: 5840, returnPct: 24.8, strategyScore: 98, portfolioScore: 94, challengeWins: 14, movement: 'up' as const },
  { name: 'CyberSentinel', level: 10, xp: 4720, returnPct: 19.4, strategyScore: 94, portfolioScore: 92, challengeWins: 11, movement: 'same' as const },
  { name: 'MacroValkyrie', level: 9, xp: 4180, returnPct: 16.2, strategyScore: 91, portfolioScore: 89, challengeWins: 9, movement: 'up' as const },
  { name: 'HorizonFiduciary', level: 8, xp: 3650, returnPct: 13.8, strategyScore: 88, portfolioScore: 96, challengeWins: 7, movement: 'down' as const },
  { name: 'FluxTrader', level: 8, xp: 3420, returnPct: 15.5, strategyScore: 84, portfolioScore: 82, challengeWins: 8, movement: 'up' as const },
  { name: 'ApexCompounder', level: 7, xp: 2980, returnPct: 11.2, strategyScore: 82, portfolioScore: 86, challengeWins: 6, movement: 'down' as const },
  { name: 'VanguardShadow', level: 7, xp: 2750, returnPct: 9.8, strategyScore: 80, portfolioScore: 88, challengeWins: 4, movement: 'same' as const },
  { name: 'SiliconBull', level: 6, xp: 2350, returnPct: 8.4, strategyScore: 78, portfolioScore: 80, challengeWins: 3, movement: 'same' as const },
  { name: 'GlitchArbitrage', level: 5, xp: 1920, returnPct: 6.2, strategyScore: 75, portfolioScore: 76, challengeWins: 2, movement: 'down' as const },
]

/**
 * Computes live Leaderboard entries merging real local player data with simulated competitors.
 */
export function computeLeaderboard(
  category: LeaderboardCategory,
  timeframe: LeaderboardTimeframe,
): LeaderboardEntry[] {
  const profile = loadUserProfile()
  const xpStats = calculateTotalPlayerXP()

  // Collect real local user metrics
  let userReturnPct = 14.2
  let userStrategyScore = 85
  let userPortfolioScore = 88
  let userChallengeWins = 5

  if (typeof window !== 'undefined') {
    try {
      // Real Strategy Lab score
      const lRaw = localStorage.getItem('stockquest_lab_missions_v1')
      if (lRaw) {
        const missions = Object.values(JSON.parse(lRaw)) as { score?: number }[]
        if (missions.length > 0) {
          const sum = missions.reduce((acc, m) => acc + (m.score || 0), 0)
          userStrategyScore = Math.round(sum / missions.length)
        }
      }

      // Real Community challenge wins
      const cRaw = localStorage.getItem('stockquest_community_claimed_xp_v1')
      if (cRaw) {
        const commWins = JSON.parse(cRaw)
        if (Array.isArray(commWins)) {
          userChallengeWins = 5 + commWins.length
        }
      }

      // Real Trading Arena return
      const aRaw = localStorage.getItem('stockquest_arena_account_v1')
      if (aRaw) {
        const acct = JSON.parse(aRaw)
        if (acct && acct.startingBalance > 0) {
          const pnl = acct.realizedPnl || 0
          userReturnPct = Math.round((pnl / acct.startingBalance) * 1000) / 10
        }
      }
    } catch {
      // Ignore
    }
  }

  // Adjust for timeframe multiplier (for simulated competitors)
  const timeMultiplier = timeframe === 'weekly' ? 0.35 : timeframe === 'monthly' ? 0.75 : 1.0

  // Build raw competitor entries
  interface RawEntry {
    name: string
    isUser: boolean
    level: number
    xp: number
    numericValue: number
    metricLabel: string
    metricValueString: string
    movement: 'up' | 'down' | 'same'
  }

  const rawEntries: RawEntry[] = BASE_SIMULATED_COMPETITORS.map((c) => {
    let numericValue = 0
    let metricLabel = ''
    let metricValueString = ''

    if (category === 'overall_xp') {
      numericValue = Math.round(c.xp * timeMultiplier)
      metricLabel = 'Total XP'
      metricValueString = `${numericValue.toLocaleString()} XP`
    } else if (category === 'trading_pnl') {
      numericValue = Math.round(c.returnPct * timeMultiplier * 10) / 10
      metricLabel = 'Simulated Return'
      metricValueString = `${numericValue >= 0 ? '+' : ''}${numericValue}%`
    } else if (category === 'strategy_score') {
      numericValue = c.strategyScore
      metricLabel = 'Strategy Mastery'
      metricValueString = `${numericValue}/100`
    } else if (category === 'portfolio_score') {
      numericValue = c.portfolioScore
      metricLabel = 'Diversification'
      metricValueString = `${numericValue}/100`
    } else {
      numericValue = Math.max(1, Math.round(c.challengeWins * timeMultiplier))
      metricLabel = 'Challenge Wins'
      metricValueString = `${numericValue} Wins`
    }

    return {
      name: `${c.name} (Simulated)`,
      isUser: false,
      level: c.level,
      xp: Math.round(c.xp * timeMultiplier),
      numericValue,
      metricLabel,
      metricValueString,
      movement: c.movement,
    }
  })

  // User raw entry
  let userNumericValue = 0
  let userMetricLabel = ''
  let userMetricValueString = ''

  if (category === 'overall_xp') {
    userNumericValue = Math.round(xpStats.totalXP * timeMultiplier)
    userMetricLabel = 'Total XP'
    userMetricValueString = `${userNumericValue.toLocaleString()} XP`
  } else if (category === 'trading_pnl') {
    userNumericValue = Math.round(userReturnPct * timeMultiplier * 10) / 10
    userMetricLabel = 'Simulated Return'
    userMetricValueString = `${userNumericValue >= 0 ? '+' : ''}${userNumericValue}%`
  } else if (category === 'strategy_score') {
    userNumericValue = userStrategyScore
    userMetricLabel = 'Strategy Mastery'
    userMetricValueString = `${userNumericValue}/100`
  } else if (category === 'portfolio_score') {
    userNumericValue = userPortfolioScore
    userMetricLabel = 'Diversification'
    userMetricValueString = `${userNumericValue}/100`
  } else {
    userNumericValue = Math.max(1, Math.round(userChallengeWins * timeMultiplier))
    userMetricLabel = 'Challenge Wins'
    userMetricValueString = `${userNumericValue} Wins`
  }

  rawEntries.push({
    name: `${profile.displayName || profile.username} (You)`,
    isUser: true,
    level: xpStats.level,
    xp: Math.round(xpStats.totalXP * timeMultiplier),
    numericValue: userNumericValue,
    metricLabel: userMetricLabel,
    metricValueString: userMetricValueString,
    movement: 'up',
  })

  // Sort descending by numericValue
  rawEntries.sort((a, b) => b.numericValue - a.numericValue)

  // Map to LeaderboardEntry with rank
  return rawEntries.map((item, index) => {
    const rank = index + 1
    const tone: 'cyan' | 'blue' | 'violet' | 'amber' =
      rank === 1 ? 'amber' : rank === 2 ? 'cyan' : rank === 3 ? 'violet' : 'blue'

    return {
      rank,
      name: item.name,
      isUser: item.isUser,
      level: item.level,
      xp: item.xp,
      primaryMetricLabel: item.metricLabel,
      primaryMetricValue: item.metricValueString,
      badgeTone: tone,
      movement: item.movement,
    }
  })
}
