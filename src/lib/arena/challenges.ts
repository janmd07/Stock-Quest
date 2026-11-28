import type { ActiveChallengeSession, ChallengeDefinition, TradingAccount } from './types'

export const ARENA_CHALLENGES: ChallengeDefinition[] = [
  {
    id: 'market-starter',
    title: 'Market Starter',
    subtitle: 'Foundation Sprint // Fast-Paced Entry',
    difficulty: 'Novice',
    durationSeconds: 180, // 3 mins
    startingBankroll: 50_000,
    targetProfitPercent: 2.5, // +$1,250
    maxDrawdownPercent: 5.0,
    minTradesRequired: 3,
    description: 'Execute your first simulated trades, time your entries, and secure a +2.5% net profit within 3 minutes.',
    objective: 'Generate at least +2.5% simulated return with a minimum of 3 completed trades.',
    riskConstraint: 'Maximum allowed drawdown is 5.0%. Do not breach risk parameters.',
    xpReward: 250,
  },
  {
    id: 'momentum-hunter',
    title: 'Momentum Hunter',
    subtitle: 'Multi-Asset Trading // Volatility Timing',
    difficulty: 'Intermediate',
    durationSeconds: 300, // 5 mins
    startingBankroll: 100_000,
    targetProfitPercent: 5.0, // +$5,000
    maxDrawdownPercent: 6.0,
    minTradesRequired: 5,
    description: 'Ride market waves across tech and energy movers. Manage 5 or more round-trips to bag +5.0% gains.',
    objective: 'Achieve +5.0% return on your $100k bankroll across at least 5 completed trades.',
    riskConstraint: 'Drawdown must not exceed 6.0% from peak equity at any point.',
    xpReward: 450,
  },
  {
    id: 'risk-control',
    title: 'Risk Control',
    subtitle: 'Capital Preservation // Sharpe Optimization',
    difficulty: 'Advanced',
    durationSeconds: 360, // 6 mins
    startingBankroll: 100_000,
    targetProfitPercent: 4.0, // +$4,000
    maxDrawdownPercent: 3.0, // strict 3% max drawdown
    minTradesRequired: 6,
    description: 'A masterclass in defense. Secure +4.0% return without ever letting portfolio equity drawdown surpass 3.0%.',
    objective: 'Deliver +4.0% net gains across 6+ trades under strict risk rationing.',
    riskConstraint: 'Ultra-strict 3.0% maximum peak-to-trough drawdown threshold.',
    xpReward: 600,
  },
]

/**
 * Creates an isolated initial account for a challenge session.
 */
export function createChallengeSession(challenge: ChallengeDefinition): ActiveChallengeSession {
  const account: TradingAccount = {
    cash: challenge.startingBankroll,
    startingBalance: challenge.startingBankroll,
    positions: {},
    realizedPnl: 0,
  }

  const now = Date.now()
  return {
    challengeId: challenge.id,
    startTime: now,
    expiresAt: now + challenge.durationSeconds * 1000,
    startingBankroll: challenge.startingBankroll,
    peakEquity: challenge.startingBankroll,
    currentEquity: challenge.startingBankroll,
    maxObservedDrawdownPct: 0,
    completedTradesCount: 0,
    account,
    status: 'ACTIVE',
  }
}

/**
 * Evaluates an active challenge session against current portfolio equity and market ticks.
 */
export function evaluateChallenge(
  session: ActiveChallengeSession,
  currentEquity: number,
  now = Date.now(),
): ActiveChallengeSession {
  if (session.status !== 'ACTIVE') return session

  const def = ARENA_CHALLENGES.find((c) => c.id === session.challengeId)
  if (!def) return session

  // Track peak equity and current drawdown
  const newPeak = Math.max(session.peakEquity, currentEquity)
  const currentDrawdownPct =
    newPeak > 0 ? Math.round(((newPeak - currentEquity) / newPeak) * 10000) / 100 : 0
  const maxObservedDrawdownPct = Math.max(session.maxObservedDrawdownPct, currentDrawdownPct)

  const returnPct =
    session.startingBankroll > 0
      ? Math.round(((currentEquity - session.startingBankroll) / session.startingBankroll) * 10000) / 100
      : 0

  // 1. Check Drawdown Breach
  if (maxObservedDrawdownPct > def.maxDrawdownPercent) {
    return {
      ...session,
      peakEquity: newPeak,
      currentEquity,
      maxObservedDrawdownPct,
      status: 'FAILED',
      failureReason: `Exceeded maximum allowed drawdown (${maxObservedDrawdownPct.toFixed(1)}% > ${def.maxDrawdownPercent}% limit).`,
      completedAt: new Date(now).toISOString(),
    }
  }

  // 2. Check Win Condition
  if (
    returnPct >= def.targetProfitPercent &&
    session.completedTradesCount >= def.minTradesRequired
  ) {
    return {
      ...session,
      peakEquity: newPeak,
      currentEquity,
      maxObservedDrawdownPct,
      status: 'WON',
      completedAt: new Date(now).toISOString(),
    }
  }

  // 3. Check Time Expiry
  if (now >= session.expiresAt) {
    const isTargetMet = returnPct >= def.targetProfitPercent
    const isTradesMet = session.completedTradesCount >= def.minTradesRequired

    if (isTargetMet && isTradesMet) {
      return {
        ...session,
        peakEquity: newPeak,
        currentEquity,
        maxObservedDrawdownPct,
        status: 'WON',
        completedAt: new Date(now).toISOString(),
      }
    }

    return {
      ...session,
      peakEquity: newPeak,
      currentEquity,
      maxObservedDrawdownPct,
      status: 'FAILED',
      failureReason: `Time expired before hitting target (${returnPct.toFixed(1)}% / ${def.targetProfitPercent}% target, ${session.completedTradesCount}/${def.minTradesRequired} trades).`,
      completedAt: new Date(now).toISOString(),
    }
  }

  // Otherwise, still active
  return {
    ...session,
    peakEquity: newPeak,
    currentEquity,
    maxObservedDrawdownPct,
  }
}
