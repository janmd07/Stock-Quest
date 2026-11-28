import {
  calculateHoldings,
  calculatePortfolioAnalytics,
  validatePortfolio,
  VIRTUAL_BUDGET,
} from '../src/lib/portfolioMath'

function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`❌ Assertion failed: ${message}`)
    process.exit(1)
  }
}

console.log('--- Testing Portfolio Math & Validation Engine ---')

// Test 1: Empty allocations
const emptyValidation = validatePortfolio({})
assert(!emptyValidation.isValid, 'Empty portfolio should be invalid')
assert(emptyValidation.remainingCashPercentage === 100, 'Empty portfolio should have 100% cash')
assert(emptyValidation.remainingCashDollars === VIRTUAL_BUDGET, 'Empty portfolio cash should equal virtual budget')
console.log('✓ Empty portfolio validation passed')

// Test 2: Valid balanced portfolio (5 stocks, 20% each = 100%)
const balancedAllocations = {
  NVDA: 20,
  MSFT: 20,
  AAPL: 20,
  LLY: 20,
  NEE: 20,
}
const balancedValidation = validatePortfolio(balancedAllocations)
assert(balancedValidation.isValid, 'Balanced portfolio should be valid')
assert(balancedValidation.canComplete, 'Balanced portfolio should be completable')
assert(balancedValidation.totalAllocationPercentage === 100, 'Total allocation should be 100%')
assert(balancedValidation.remainingCashPercentage === 0, 'Remaining cash should be 0%')
assert(balancedValidation.errors.length === 0, 'Should have 0 errors')
console.log('✓ Balanced portfolio validation passed')

// Test 3: Over 25% single stock rule violation
const overMaxAllocations = {
  NVDA: 30, // Exceeds 25%
  MSFT: 20,
  AAPL: 20,
}
const overMaxValidation = validatePortfolio(overMaxAllocations)
assert(!overMaxValidation.isValid, 'Portfolio with >25% single stock should be invalid')
assert(overMaxValidation.errors.some((e) => e.includes('25% single-stock ceiling')), 'Error message should mention 25% ceiling')
console.log('✓ Max 25% single-stock allocation check passed')

// Test 4: Over 100% total allocation violation
const overTotalAllocations = {
  NVDA: 25,
  MSFT: 25,
  AAPL: 25,
  LLY: 25,
  NEE: 10, // Total = 110%
}
const overTotalValidation = validatePortfolio(overTotalAllocations)
assert(!overTotalValidation.isValid, 'Portfolio with >100% total allocation should be invalid')
assert(overTotalValidation.errors.some((e) => e.includes('exceeds the 100% virtual budget')), 'Error message should mention total >100%')
console.log('✓ Total 100% allocation ceiling check passed')

// Test 5: Under 5 stocks warning
const fewStocksAllocations = {
  NVDA: 20,
  MSFT: 20,
}
const fewStocksValidation = validatePortfolio(fewStocksAllocations)
assert(fewStocksValidation.isValid, 'Fewer than 5 stocks can still be valid if <=100% and <=25%')
assert(fewStocksValidation.warnings.some((w) => w.includes('Fewer than 5 stocks') || w.includes('Five or more stocks')), 'Should warn about fewer than 5 stocks')
console.log('✓ Under 5 stocks advisory warning check passed')

// Test 6: Holdings dollar & shares calculations
const holdings = calculateHoldings({ NVDA: 20 })
assert(holdings.length === 1, 'Should have 1 holding')
assert(holdings[0].dollarValue === 20000, '20% of 100,000 should be 20,000')
assert(holdings[0].shares > 0, 'Shares should be calculated from simulated price')
console.log('✓ Dollar and share unit calculations passed')

// Test 7: Analytics calculations
const analytics = calculatePortfolioAnalytics(balancedAllocations)
assert(analytics.investedPercentage === 100, 'Invested percentage should be 100%')
assert(analytics.investedDollars === VIRTUAL_BUDGET, 'Invested dollars should equal budget')
assert(analytics.sectorExposures.length >= 3, 'Should have multiple sectors represented')
assert(analytics.diversificationScore >= 60, 'Balanced 5-stock multi-sector portfolio should have good diversification score')
assert(['Low', 'Moderate', 'High', 'Very High'].includes(analytics.riskCategory), 'Risk category should be a valid level')
console.log('✓ Portfolio analytics calculations passed')

console.log('🎉 All Portfolio Math & Validation Tests Passed Successfully!')
