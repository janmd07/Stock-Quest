export interface SavedPortfolio {
  id: string
  name: string
  allocations: Record<string, number> // symbol -> percentage
  createdAt: string
  updatedAt: string
  completed?: boolean
  completedAt?: string
  diversificationScore?: number
  riskCategory?: string
}

const STORAGE_KEY = 'stockquest_saved_portfolios_v1'
const LAST_ACTIVE_KEY = 'stockquest_last_active_portfolio_v1'
const COMPLETED_XP_KEY = 'stockquest_awarded_xp_portfolios_v1'

/**
 * Creates a balanced starter portfolio template for new strategists.
 */
export function createDefaultPortfolio(): SavedPortfolio {
  return {
    id: `portfolio-${Date.now()}`,
    name: 'Tactical Growth Alpha',
    allocations: {
      NVDA: 15,
      MSFT: 20,
      AAPL: 15,
      LLY: 15,
      NEE: 15,
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    completed: false,
  }
}

/**
 * Loads all saved portfolios from localStorage with graceful fallback.
 */
export function loadAllPortfolios(): SavedPortfolio[] {
  if (typeof window === 'undefined') return [createDefaultPortfolio()]
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      const defaultPortfolio = createDefaultPortfolio()
      savePortfolio(defaultPortfolio)
      return [defaultPortfolio]
    }
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed
    }
    const defaultPortfolio = createDefaultPortfolio()
    savePortfolio(defaultPortfolio)
    return [defaultPortfolio]
  } catch (err) {
    console.warn('StockQuest: Failed to parse stored portfolios from localStorage, resetting to default.', err)
    const defaultPortfolio = createDefaultPortfolio()
    return [defaultPortfolio]
  }
}

/**
 * Saves or updates a portfolio in localStorage.
 */
export function savePortfolio(portfolio: SavedPortfolio): void {
  if (typeof window === 'undefined') return
  try {
    const current = loadAllPortfolios().filter((p) => p.id !== portfolio.id)
    const updated: SavedPortfolio = {
      ...portfolio,
      updatedAt: new Date().toISOString(),
    }
    const nextList = [updated, ...current]
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextList))
    setLastActivePortfolioId(updated.id)
  } catch (err) {
    console.error('StockQuest: Error saving portfolio to localStorage', err)
  }
}

/**
 * Deletes a portfolio by ID. Always retains at least one active portfolio.
 */
export function deletePortfolio(id: string): SavedPortfolio[] {
  if (typeof window === 'undefined') return []
  try {
    const current = loadAllPortfolios()
    const filtered = current.filter((p) => p.id !== id)
    if (filtered.length === 0) {
      const fresh = createDefaultPortfolio()
      localStorage.setItem(STORAGE_KEY, JSON.stringify([fresh]))
      setLastActivePortfolioId(fresh.id)
      return [fresh]
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered))
    const lastActive = getLastActivePortfolioId()
    if (lastActive === id) {
      setLastActivePortfolioId(filtered[0].id)
    }
    return filtered
  } catch (err) {
    console.error('StockQuest: Error deleting portfolio from localStorage', err)
    return []
  }
}

/**
 * Retrieves the ID of the last active portfolio.
 */
export function getLastActivePortfolioId(): string | null {
  if (typeof window === 'undefined') return null
  try {
    return localStorage.getItem(LAST_ACTIVE_KEY)
  } catch {
    return null
  }
}

/**
 * Records the last active portfolio ID.
 */
export function setLastActivePortfolioId(id: string): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(LAST_ACTIVE_KEY, id)
  } catch {
    // Ignore storage quota/permission issues
  }
}

/**
 * Checks if completion XP has already been awarded for a given portfolio ID.
 */
export function hasAwardedCompletionXP(portfolioId: string): boolean {
  if (typeof window === 'undefined') return false
  try {
    const raw = localStorage.getItem(COMPLETED_XP_KEY)
    if (!raw) return false
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.includes(portfolioId)
  } catch {
    return false
  }
}

/**
 * Marks a portfolio ID as having received completion XP so it cannot be claimed repeatedly.
 */
export function markCompletionXPAwarded(portfolioId: string): void {
  if (typeof window === 'undefined') return
  try {
    const raw = localStorage.getItem(COMPLETED_XP_KEY)
    const list: string[] = raw ? JSON.parse(raw) : []
    if (!list.includes(portfolioId)) {
      list.push(portfolioId)
      localStorage.setItem(COMPLETED_XP_KEY, JSON.stringify(list))
    }
  } catch (err) {
    console.error('StockQuest: Failed to record completion XP', err)
  }
}
