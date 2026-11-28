import type { ActiveChallengeSession, TradeRecord, TradingAccount } from './types'

const ACCOUNT_KEY = 'stockquest_arena_account_v1'
const TRADES_KEY = 'stockquest_arena_trades_v1'
const CHALLENGE_SESSION_KEY = 'stockquest_arena_challenge_session_v1'
const CLAIMED_CHALLENGES_XP_KEY = 'stockquest_arena_claimed_challenge_xp_v1'

export const DEFAULT_FREE_PLAY_BALANCE = 100_000

export function createDefaultAccount(): TradingAccount {
  return {
    cash: DEFAULT_FREE_PLAY_BALANCE,
    startingBalance: DEFAULT_FREE_PLAY_BALANCE,
    positions: {},
    realizedPnl: 0,
  }
}

/**
 * Loads the user's free-play trading account from localStorage.
 */
export function loadArenaAccount(): TradingAccount {
  if (typeof window === 'undefined') return createDefaultAccount()
  try {
    const raw = localStorage.getItem(ACCOUNT_KEY)
    if (!raw) return createDefaultAccount()
    const parsed = JSON.parse(raw)
    if (parsed && typeof parsed.cash === 'number' && parsed.positions) {
      return parsed
    }
    return createDefaultAccount()
  } catch (err) {
    console.warn('StockQuest: Failed to parse arena account, using default.', err)
    return createDefaultAccount()
  }
}

/**
 * Saves the user's free-play trading account to localStorage.
 */
export function saveArenaAccount(account: TradingAccount): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(ACCOUNT_KEY, JSON.stringify(account))
  } catch (err) {
    console.error('StockQuest: Failed to save arena account to localStorage', err)
  }
}

/**
 * Loads the trade history ledger from localStorage.
 */
export function loadTradeHistory(): TradeRecord[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(TRADES_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

/**
 * Appends a new trade record to the ledger.
 */
export function recordTrade(trade: TradeRecord): TradeRecord[] {
  if (typeof window === 'undefined') return [trade]
  try {
    const current = loadTradeHistory()
    const updated = [trade, ...current].slice(0, 100) // retain last 100 trades
    localStorage.setItem(TRADES_KEY, JSON.stringify(updated))
    return updated
  } catch {
    return [trade]
  }
}

/**
 * Loads active challenge session if one is currently in progress.
 */
export function loadActiveChallengeSession(): ActiveChallengeSession | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(CHALLENGE_SESSION_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

/**
 * Saves the current challenge session.
 */
export function saveChallengeSession(session: ActiveChallengeSession | null): void {
  if (typeof window === 'undefined') return
  try {
    if (session) {
      localStorage.setItem(CHALLENGE_SESSION_KEY, JSON.stringify(session))
    } else {
      localStorage.removeItem(CHALLENGE_SESSION_KEY)
    }
  } catch (err) {
    console.error('StockQuest: Failed to save challenge session', err)
  }
}

export { saveChallengeSession as saveActiveChallengeSession }

/**
 * Checks if completion XP has already been awarded for a given challenge ID.
 */
export function hasAwardedChallengeXP(challengeId: string): boolean {
  if (typeof window === 'undefined') return false
  try {
    const raw = localStorage.getItem(CLAIMED_CHALLENGES_XP_KEY)
    if (!raw) return false
    const list: string[] = JSON.parse(raw)
    return Array.isArray(list) && list.includes(challengeId)
  } catch {
    return false
  }
}

/**
 * Records that a challenge ID has awarded its completion XP.
 */
export function markChallengeXPAwarded(challengeId: string): void {
  if (typeof window === 'undefined') return
  try {
    const raw = localStorage.getItem(CLAIMED_CHALLENGES_XP_KEY)
    const list: string[] = raw ? JSON.parse(raw) : []
    if (!list.includes(challengeId)) {
      list.push(challengeId)
      localStorage.setItem(CLAIMED_CHALLENGES_XP_KEY, JSON.stringify(list))
    }
  } catch (err) {
    console.error('StockQuest: Failed to record challenge XP claim', err)
  }
}

/**
 * Resets the free-play account and trade ledger to a fresh $100k state.
 */
export function resetArenaSimulation(): TradingAccount {
  const fresh = createDefaultAccount()
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem(ACCOUNT_KEY)
      localStorage.removeItem(TRADES_KEY)
      localStorage.removeItem(CHALLENGE_SESSION_KEY)
    } catch {
      // Ignore
    }
  }
  return fresh
}
