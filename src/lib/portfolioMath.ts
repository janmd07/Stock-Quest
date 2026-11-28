import { DEMO_STOCKS, SECTOR_COLORS, type Sector, type StockItem } from '@/data/stocks'

export const VIRTUAL_BUDGET = 100_000
export const MAX_STOCK_ALLOCATION_PERCENT = 25
export const MIN_RECOMMENDED_STOCKS = 5

export interface StockAllocationInput {
  symbol: string
  percentage: number
}

export interface CalculatedHolding {
  stock: StockItem
  percentage: number
  dollarValue: number
  shares: number
  isOverMax: boolean
  isNegative: boolean
}

export interface SectorExposure {
  sector: Sector
  dollarValue: number
  percentage: number
  color: string
  stockCount: number
}

export interface PortfolioValidationResult {
  isValid: boolean
  canComplete: boolean
  totalAllocationPercentage: number
  remainingCashPercentage: number
  remainingCashDollars: number
  stockCount: number
  errors: string[]
  warnings: string[]
}

export interface PortfolioAnalyticsResult {
  investedDollars: number
  investedPercentage: number
  remainingCashDollars: number
  remainingCashPercentage: number
  sectorExposures: SectorExposure[]
  diversificationScore: number // 0 to 100
  diversificationRating: 'Poor' | 'Fair' | 'Good' | 'Excellent'
  diversificationExplanation: string
  riskScore: number // 0 to 100
  riskCategory: 'Low' | 'Moderate' | 'High' | 'Very High'
  riskExplanation: string
}

/**
 * Finds a stock in the simulated stock universe by its ticker symbol.
 */
export function getStockBySymbol(symbol: string): StockItem | undefined {
  return DEMO_STOCKS.find((s) => s.symbol.toUpperCase() === symbol.toUpperCase())
}

/**
 * Calculates per-holding dollar values, estimated shares, and flags individual limit violations.
 */
export function calculateHoldings(
  allocations: Record<string, number>,
): CalculatedHolding[] {
  return Object.entries(allocations).map(([symbol, percentage]) => {
    const stock = getStockBySymbol(symbol) || {
      symbol,
      name: symbol,
      sector: 'Technology' as Sector,
      simulatedPrice: 100,
      description: 'Simulated Asset',
      risk: 'Moderate' as const,
      betaSimulated: 1.0,
      dividendYield: 0,
    }

    const cleanPct = Number(percentage) || 0
    const dollarValue = (cleanPct / 100) * VIRTUAL_BUDGET
    const shares = stock.simulatedPrice > 0 ? dollarValue / stock.simulatedPrice : 0
    const isOverMax = cleanPct > MAX_STOCK_ALLOCATION_PERCENT
    const isNegative = cleanPct < 0

    return {
      stock,
      percentage: cleanPct,
      dollarValue,
      shares,
      isOverMax,
      isNegative,
    }
  })
}

/**
 * Validates the portfolio against all game and construction constraints.
 */
export function validatePortfolio(
  allocations: Record<string, number>,
): PortfolioValidationResult {
  const holdings = calculateHoldings(allocations)
  const errors: string[] = []
  const warnings: string[] = []

  let totalPct = 0
  let stocksWithAllocation = 0

  holdings.forEach((h) => {
    totalPct += h.percentage
    if (h.percentage > 0) stocksWithAllocation += 1

    if (h.isNegative) {
      errors.push(`${h.stock.symbol}: Allocation cannot be negative (${h.percentage.toFixed(1)}%).`)
    }
    if (h.isOverMax) {
      errors.push(
        `${h.stock.symbol}: Allocation of ${h.percentage.toFixed(1)}% exceeds the 25% single-stock ceiling.`,
      )
    }
  })

  // Round to 2 decimals for precision comparison
  totalPct = Math.round(totalPct * 100) / 100

  if (totalPct > 100.0) {
    errors.push(
      `Total allocation is ${totalPct.toFixed(1)}%, which exceeds the 100% virtual budget limit by ${(totalPct - 100).toFixed(1)}%.`,
    )
  }

  if (holdings.length === 0 || stocksWithAllocation === 0) {
    errors.push('No stocks have an allocation. Allocate virtual funds to at least one stock.')
  }

  // Warnings (Advisories for strategic quality)
  if (stocksWithAllocation > 0 && stocksWithAllocation < MIN_RECOMMENDED_STOCKS) {
    warnings.push(
      `High concentration alert: Only ${stocksWithAllocation} stock${stocksWithAllocation === 1 ? '' : 's'} allocated. Five or more stocks recommended for resilience.`,
    )
  }

  const remainingCashPct = Math.max(0, Math.round((100 - totalPct) * 100) / 100)
  const remainingCashDollars = (remainingCashPct / 100) * VIRTUAL_BUDGET

  if (remainingCashPct > 50) {
    warnings.push(
      `High cash drag: ${remainingCashPct.toFixed(1)}% remains unallocated cash ($${remainingCashDollars.toLocaleString()}).`,
    )
  }

  const isValid = errors.length === 0
  const canComplete = isValid && stocksWithAllocation >= 1

  return {
    isValid,
    canComplete,
    totalAllocationPercentage: totalPct,
    remainingCashPercentage: remainingCashPct,
    remainingCashDollars,
    stockCount: holdings.length,
    errors,
    warnings,
  }
}

/**
 * Calculates sector exposures, diversification rating, risk classification, and cash reserves.
 */
export function calculatePortfolioAnalytics(
  allocations: Record<string, number>,
): PortfolioAnalyticsResult {
  const holdings = calculateHoldings(allocations)

  const sectorMap: Record<Sector, { dollars: number; count: number }> = {
    Technology: { dollars: 0, count: 0 },
    Healthcare: { dollars: 0, count: 0 },
    Financials: { dollars: 0, count: 0 },
    Energy: { dollars: 0, count: 0 },
    Consumer: { dollars: 0, count: 0 },
    Industrials: { dollars: 0, count: 0 },
  }

  let totalInvestedDollars = 0
  let totalInvestedPct = 0

  holdings.forEach((h) => {
    if (h.percentage > 0) {
      sectorMap[h.stock.sector].dollars += h.dollarValue
      sectorMap[h.stock.sector].count += 1
      totalInvestedDollars += h.dollarValue
      totalInvestedPct += h.percentage
    }
  })

  // Sector breakdown
  const sectorExposures: SectorExposure[] = (Object.keys(sectorMap) as Sector[])
    .map((sec) => {
      const dollars = sectorMap[sec].dollars
      const pct = totalInvestedDollars > 0 ? (dollars / VIRTUAL_BUDGET) * 100 : 0
      return {
        sector: sec,
        dollarValue: dollars,
        percentage: Math.round(pct * 10) / 10,
        color: SECTOR_COLORS[sec],
        stockCount: sectorMap[sec].count,
      }
    })
    .filter((s) => s.dollarValue > 0)
    .sort((a, b) => b.dollarValue - a.dollarValue)

  const remainingCashPct = Math.max(0, 100 - totalInvestedPct)
  const remainingCashDollars = (remainingCashPct / 100) * VIRTUAL_BUDGET

  // --- DIVERSIFICATION SCORE (0 to 100) ---
  // Factor 1: Asset Count (up to 30 pts)
  const activeStocks = holdings.filter((h) => h.percentage > 0)
  const stockCount = activeStocks.length
  let stockScore = 0
  if (stockCount === 1) stockScore = 5
  else if (stockCount === 2) stockScore = 10
  else if (stockCount === 3) stockScore = 16
  else if (stockCount === 4) stockScore = 22
  else if (stockCount >= 5 && stockCount < 7) stockScore = 26
  else if (stockCount >= 7) stockScore = 30

  // Factor 2: Sector Breadth (up to 35 pts)
  const activeSectorsCount = sectorExposures.length
  let sectorScore = 0
  if (activeSectorsCount === 1) sectorScore = 8
  else if (activeSectorsCount === 2) sectorScore = 16
  else if (activeSectorsCount === 3) sectorScore = 24
  else if (activeSectorsCount === 4) sectorScore = 30
  else if (activeSectorsCount >= 5) sectorScore = 35

  // Factor 3: Concentration Balance / HHI (up to 35 pts)
  let concentrationScore = 0
  if (totalInvestedPct > 0) {
    // sum of normalized squared weights
    const sumSq = activeStocks.reduce((sum, h) => {
      const relWeight = h.percentage / totalInvestedPct
      return sum + relWeight * relWeight
    }, 0)
    // For 5 equal weights, sumSq = 0.20 -> score ~35. For 1 stock, sumSq = 1.0 -> score ~5
    concentrationScore = Math.max(0, Math.round(35 * (1 - (sumSq - 0.15) / 0.85)))
  }

  let diversificationScore = stockScore + sectorScore + concentrationScore
  if (stockCount === 0) diversificationScore = 0
  diversificationScore = Math.min(100, Math.max(0, diversificationScore))

  let diversificationRating: 'Poor' | 'Fair' | 'Good' | 'Excellent' = 'Poor'
  let diversificationExplanation = 'Allocate virtual funds across multiple stocks to begin diversifying.'

  if (diversificationScore >= 80) {
    diversificationRating = 'Excellent'
    diversificationExplanation = `Well-diversified portfolio across ${activeSectorsCount} sectors with balanced asset sizing.`
  } else if (diversificationScore >= 60) {
    diversificationRating = 'Good'
    diversificationExplanation = `Solid spread across ${activeSectorsCount} sectors. Adding further sector exposure could improve stability.`
  } else if (diversificationScore >= 40) {
    diversificationRating = 'Fair'
    diversificationExplanation = `Moderate concentration in ${activeSectorsCount} sector${activeSectorsCount === 1 ? '' : 's'}. Consider broadening into underrepresented industries.`
  } else if (stockCount > 0) {
    diversificationRating = 'Poor'
    diversificationExplanation = `High concentration risk: limited to ${stockCount} stock${stockCount === 1 ? '' : 's'} across ${activeSectorsCount} sector${activeSectorsCount === 1 ? '' : 's'}.`
  }

  // --- RISK SCORE (0 to 100) ---
  const RISK_WEIGHTS: Record<StockItem['risk'], number> = {
    Low: 25,
    Moderate: 50,
    High: 75,
    'Very High': 95,
  }

  let rawRiskSum = 0
  activeStocks.forEach((h) => {
    const weight = h.percentage
    const stockRiskFactor = RISK_WEIGHTS[h.stock.risk] || 50
    rawRiskSum += weight * stockRiskFactor
  })

  // Weighted asset risk
  const investedAssetRisk = totalInvestedPct > 0 ? rawRiskSum / totalInvestedPct : 0

  // Cash damping: Cash is risk factor 5
  const blendedRisk = (investedAssetRisk * (totalInvestedPct / 100)) + (5 * (remainingCashPct / 100))

  // Sector concentration penalty: if any single sector > 45% of invested funds, add +8
  let sectorConcentrationPenalty = 0
  sectorExposures.forEach((sec) => {
    if (totalInvestedPct > 0 && (sec.dollarValue / totalInvestedDollars) > 0.45) {
      sectorConcentrationPenalty += 8
    }
  })

  let finalRiskScore = Math.round(blendedRisk + sectorConcentrationPenalty)
  if (stockCount === 0) finalRiskScore = 5 // pure cash
  finalRiskScore = Math.min(100, Math.max(0, finalRiskScore))

  let riskCategory: 'Low' | 'Moderate' | 'High' | 'Very High' = 'Moderate'
  let riskExplanation = ''

  if (finalRiskScore < 35) {
    riskCategory = 'Low'
    riskExplanation =
      remainingCashPct > 40
        ? `Low risk driven by large virtual cash reserve (${remainingCashPct.toFixed(0)}%) and defensive asset holdings.`
        : 'Anchored by low-volatility blue-chip holdings and balanced allocations.'
  } else if (finalRiskScore < 60) {
    riskCategory = 'Moderate'
    riskExplanation =
      'Balanced profile balancing growth and defensive sectors with moderate market sensitivity.'
  } else if (finalRiskScore < 80) {
    riskCategory = 'High'
    riskExplanation =
      'Elevated risk driven by high-growth equities and concentration in volatile tech or energy sectors.'
  } else {
    riskCategory = 'Very High'
    riskExplanation =
      'Significant volatility profile driven by high-beta assets and heavy sector concentration.'
  }

  return {
    investedDollars: totalInvestedDollars,
    investedPercentage: Math.round(totalInvestedPct * 100) / 100,
    remainingCashDollars,
    remainingCashPercentage: remainingCashPct,
    sectorExposures,
    diversificationScore,
    diversificationRating,
    diversificationExplanation,
    riskScore: finalRiskScore,
    riskCategory,
    riskExplanation,
  }
}
