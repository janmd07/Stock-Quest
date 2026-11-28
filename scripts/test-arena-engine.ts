import {
  calculateAccountValuation,
  executeBuyOrder,
  executeSellOrder,
  validateOrder,
} from '../src/lib/arena/orderEngine'
import {
  ARENA_CHALLENGES,
  createChallengeSession,
  evaluateChallenge,
} from '../src/lib/arena/challenges'
import { computeNextPrice } from '../src/lib/arena/marketEngine'
import { DEMO_STOCKS } from '../src/data/stocks'
import type { TradingAccount } from '../src/lib/arena/types'

function assert(condition: boolean, message: string) {
  if (!condition) {
    console.error(`❌ Assertion failed: ${message}`)
    process.exit(1)
  }
}

console.log('--- Testing StockQuest Arena Trading & Order Engine ---')

// Initial test account
const initialAccount: TradingAccount = {
  cash: 100_000,
  startingBalance: 100_000,
  positions: {},
  realizedPnl: 0,
}

// 1. Test Buy Order Execution
const nvda = DEMO_STOCKS.find((s) => s.symbol === 'NVDA')!
const buyResult1 = executeBuyOrder(initialAccount, 'NVDA', 100, 100.0)

assert(buyResult1.updatedAccount.cash === 90_000, 'Cash should decrease by 100 * 100 = 10,000')
assert(buyResult1.updatedAccount.positions['NVDA'].shares === 100, 'Should hold 100 NVDA shares')
assert(buyResult1.updatedAccount.positions['NVDA'].avgEntryPrice === 100.0, 'Avg price should be 100.0')
assert(buyResult1.trade.type === 'BUY', 'Trade record type should be BUY')
assert(buyResult1.trade.shares === 100, 'Trade record shares should be 100')
console.log('✓ Initial Buy order execution verified')

// 2. Test Second Buy (Weighted Average Entry Price)
const buyResult2 = executeBuyOrder(buyResult1.updatedAccount, 'NVDA', 100, 150.0)
// Total 200 shares, cost = 10,000 + 15,000 = 25,000. Avg price = 125.0
assert(buyResult2.updatedAccount.cash === 75_000, 'Cash should be 75,000')
assert(buyResult2.updatedAccount.positions['NVDA'].shares === 200, 'Total shares should be 200')
assert(buyResult2.updatedAccount.positions['NVDA'].avgEntryPrice === 125.0, 'Weighted average price should be 125.0')
assert(buyResult2.updatedAccount.positions['NVDA'].totalCost === 25_000, 'Total cost should be 25,000')
console.log('✓ Weighted average entry price calculation verified')

// 3. Test Insufficient Cash Rejection
const overBuyValidation = validateOrder(buyResult2.updatedAccount, 'NVDA', 'BUY', 1000, 100.0) // needs $100k, has $75k
assert(!overBuyValidation.isValid, 'Order exceeding cash balance should be rejected')
assert(Boolean(overBuyValidation.error?.includes('Insufficient virtual cash')), 'Error should specify insufficient cash')
console.log('✓ Insufficient cash rejection verified')

// 4. Test Partial Sell Order & Realized P/L
// Sell 100 shares of NVDA at $175 (avg cost was $125).
// Gain = 100 * (175 - 125) = +$5,000 realized profit.
const sellResult1 = executeSellOrder(buyResult2.updatedAccount, 'NVDA', 100, 175.0)
assert(sellResult1.realizedPnl === 5_000, 'Realized profit should be +$5,000')
assert(sellResult1.updatedAccount.realizedPnl === 5_000, 'Account cumulative realized PnL should be 5,000')
assert(sellResult1.updatedAccount.cash === 75_000 + 17_500, 'Cash should increase by $17,500 to 92,500')
assert(sellResult1.updatedAccount.positions['NVDA'].shares === 100, 'Remaining shares should be 100')
assert(sellResult1.updatedAccount.positions['NVDA'].avgEntryPrice === 125.0, 'Remaining avg price should remain 125.0')
console.log('✓ Partial sell order and realized P/L calculation verified')

// 5. Test Full Position Close (Remaining shares = 0)
// Sell remaining 100 shares at $120 (loss = 100 * (120 - 125) = -$500)
const sellResult2 = executeSellOrder(sellResult1.updatedAccount, 'NVDA', 100, 120.0)
assert(sellResult2.realizedPnl === -500, 'Realized loss should be -$500')
assert(sellResult2.updatedAccount.realizedPnl === 4_500, 'Net cumulative realized PnL should be 4,500')
assert(sellResult2.updatedAccount.positions['NVDA'] === undefined, 'Position should be completely removed on full sell')
console.log('✓ Full position close and position cleanup verified')

// 6. Test Overselling Rejection
const overSellValidation = validateOrder(sellResult2.updatedAccount, 'NVDA', 'SELL', 10, 150.0)
assert(!overSellValidation.isValid, 'Selling shares not owned should be rejected')
assert(Boolean(overSellValidation.error?.includes('do not own any shares')), 'Error should specify no shares owned')
console.log('✓ Overselling rejection verified')

// 7. Test Unrealized P/L and Total Valuation
const testAcct: TradingAccount = {
  cash: 50_000,
  startingBalance: 100_000,
  positions: {
    AAPL: { symbol: 'AAPL', shares: 100, avgEntryPrice: 200.0, totalCost: 20_000 },
    MSFT: { symbol: 'MSFT', shares: 50, avgEntryPrice: 400.0, totalCost: 20_000 },
  },
  realizedPnl: 0,
}
// Current market prices: AAPL = 220 (+20/share = +2,000), MSFT = 380 (-20/share = -1,000)
const prices = { AAPL: 220.0, MSFT: 380.0 }
const valuation = calculateAccountValuation(testAcct, prices)
assert(valuation.holdingsValue === 22_000 + 19_000, 'Holdings value should be 41,000')
assert(valuation.unrealizedPnl === 1_000, 'Unrealized PnL should be +$1,000')
assert(valuation.totalEquity === 50_000 + 41_000, 'Total equity should be $91,000')
assert(valuation.totalPnl === -9_000, 'Total PnL vs starting $100k should be -$9,000')
assert(valuation.totalPnlPercent === -9.0, 'Total PnL % should be -9.0%')
console.log('✓ Account valuation and unrealized P/L calculations verified')

// 8. Test Market Price Bounds & Deterministic Simulation
for (let i = 0; i < 50; i++) {
  const nextP = computeNextPrice(nvda, 128.5)
  assert(nextP > 1.0, 'Price must never fall below 1.0')
  assert(nextP < nvda.simulatedPrice * 4.0, 'Price must not explode unreasonably')
}
console.log('✓ Market tick bounded random walk verified')

// 9. Test Challenge Session Creation and Evaluation
const challengeDef = ARENA_CHALLENGES[0] // Market Starter: target +2.5%, max drawdown 5%, 3 trades
const session = createChallengeSession(challengeDef)
assert(session.status === 'ACTIVE', 'New challenge should be active')
assert(session.account.cash === 50_000, 'Challenge bankroll should be isolated to $50,000')

// Simulate drawdown breach (> 5% from peak)
const breachEquity = 45_000 // -10% drawdown
const failedSession = evaluateChallenge(session, breachEquity, Date.now())
assert(failedSession.status === 'FAILED', 'Challenge should fail on drawdown breach')
assert(Boolean(failedSession.failureReason?.includes('drawdown')), 'Failure reason should state drawdown breach')
console.log('✓ Challenge drawdown breach rule verified')

// Simulate win condition
const winningSession = {
  ...session,
  completedTradesCount: 3,
}
const wonEval = evaluateChallenge(winningSession, 52_000, Date.now()) // +4.0% return with 3 trades
assert(wonEval.status === 'WON', 'Challenge should win when return and trades targets are met')
console.log('✓ Challenge win condition evaluation verified')

console.log('🎉 All 9 Trading Arena Engine Test Suites Passed Successfully!')
