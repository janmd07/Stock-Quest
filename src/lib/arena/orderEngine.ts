import type { OrderType, TradeRecord, TradingAccount } from './types'

export interface OrderValidationResult {
  isValid: boolean
  error?: string
  orderValue: number
  affordableMaxShares?: number
  availableOwnedShares?: number
}

/**
 * Validates a prospective order before execution.
 */
export function validateOrder(
  account: TradingAccount,
  symbol: string,
  type: OrderType,
  shares: number,
  currentPrice: number,
): OrderValidationResult {
  if (!symbol) {
    return { isValid: false, error: 'No stock symbol selected.', orderValue: 0 }
  }

  if (isNaN(shares) || shares <= 0) {
    return { isValid: false, error: 'Order quantity must be greater than zero.', orderValue: 0 }
  }

  if (isNaN(currentPrice) || currentPrice <= 0) {
    return { isValid: false, error: 'Current price is unavailable.', orderValue: 0 }
  }

  const orderValue = Math.round(shares * currentPrice * 100) / 100

  if (type === 'BUY') {
    const affordableMaxShares = Math.floor((account.cash / currentPrice) * 100) / 100
    if (orderValue > account.cash) {
      return {
        isValid: false,
        error: `Insufficient virtual cash. Required: $${orderValue.toLocaleString()}, Available: $${account.cash.toLocaleString()}.`,
        orderValue,
        affordableMaxShares,
      }
    }
    return { isValid: true, orderValue, affordableMaxShares }
  } else {
    const position = account.positions[symbol]
    const availableOwnedShares = position ? position.shares : 0

    if (!position || availableOwnedShares <= 0) {
      return {
        isValid: false,
        error: `You do not own any shares of ${symbol} to sell.`,
        orderValue,
        availableOwnedShares: 0,
      }
    }

    if (shares > availableOwnedShares + 0.00001) {
      return {
        isValid: false,
        error: `Cannot sell ${shares} shares. You currently hold ${availableOwnedShares} shares of ${symbol}.`,
        orderValue,
        availableOwnedShares,
      }
    }

    return { isValid: true, orderValue, availableOwnedShares }
  }
}

/**
 * Executes a verified simulated buy order, updating cash, position weighted average, and trade log.
 */
export function executeBuyOrder(
  account: TradingAccount,
  symbol: string,
  shares: number,
  price: number,
  challengeId?: string,
): { updatedAccount: TradingAccount; trade: TradeRecord } {
  const validation = validateOrder(account, symbol, 'BUY', shares, price)
  if (!validation.isValid) {
    throw new Error(validation.error || 'Invalid buy order')
  }

  const cleanShares = Math.round(shares * 100) / 100
  const orderValue = Math.round(cleanShares * price * 100) / 100
  const newCash = Math.round((account.cash - orderValue) * 100) / 100

  const positions = { ...account.positions }
  const existing = positions[symbol]

  if (existing) {
    const totalShares = Math.round((existing.shares + cleanShares) * 100) / 100
    const totalCost = Math.round((existing.totalCost + orderValue) * 100) / 100
    const avgEntryPrice = Math.round((totalCost / totalShares) * 100) / 100

    positions[symbol] = {
      symbol,
      shares: totalShares,
      avgEntryPrice,
      totalCost,
    }
  } else {
    positions[symbol] = {
      symbol,
      shares: cleanShares,
      avgEntryPrice: price,
      totalCost: orderValue,
    }
  }

  const trade: TradeRecord = {
    id: `trade-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    symbol,
    type: 'BUY',
    shares: cleanShares,
    price,
    totalValue: orderValue,
    challengeId,
  }

  const updatedAccount: TradingAccount = {
    ...account,
    cash: newCash,
    positions,
  }

  return { updatedAccount, trade }
}

/**
 * Executes a verified simulated sell order, crediting cash, computing realized P/L, and reducing position.
 */
export function executeSellOrder(
  account: TradingAccount,
  symbol: string,
  shares: number,
  price: number,
  challengeId?: string,
): { updatedAccount: TradingAccount; trade: TradeRecord; realizedPnl: number } {
  const validation = validateOrder(account, symbol, 'SELL', shares, price)
  if (!validation.isValid) {
    throw new Error(validation.error || 'Invalid sell order')
  }

  const position = account.positions[symbol]
  const cleanShares = Math.min(position.shares, Math.round(shares * 100) / 100)
  const orderValue = Math.round(cleanShares * price * 100) / 100
  const costBasis = Math.round(cleanShares * position.avgEntryPrice * 100) / 100
  const realizedPnl = Math.round((orderValue - costBasis) * 100) / 100

  const newCash = Math.round((account.cash + orderValue) * 100) / 100
  const remainingShares = Math.round((position.shares - cleanShares) * 100) / 100

  const positions = { ...account.positions }
  if (remainingShares <= 0.001) {
    delete positions[symbol]
  } else {
    const newTotalCost = Math.round(remainingShares * position.avgEntryPrice * 100) / 100
    positions[symbol] = {
      ...position,
      shares: remainingShares,
      totalCost: newTotalCost,
    }
  }

  const trade: TradeRecord = {
    id: `trade-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    symbol,
    type: 'SELL',
    shares: cleanShares,
    price,
    totalValue: orderValue,
    realizedPnl,
    challengeId,
  }

  const updatedAccount: TradingAccount = {
    ...account,
    cash: newCash,
    positions,
    realizedPnl: Math.round((account.realizedPnl + realizedPnl) * 100) / 100,
  }

  return { updatedAccount, trade, realizedPnl }
}

/**
 * Calculates current total portfolio valuation and unrealized profit/loss across open positions.
 */
export function calculateAccountValuation(
  account: TradingAccount,
  prices: Record<string, number>,
): {
  totalEquity: number
  holdingsValue: number
  unrealizedPnl: number
  totalPnl: number
  totalPnlPercent: number
} {
  let holdingsValue = 0
  let totalCost = 0

  Object.values(account.positions).forEach((pos) => {
    const currentPrice = prices[pos.symbol] || pos.avgEntryPrice
    const posValue = Math.round(pos.shares * currentPrice * 100) / 100
    holdingsValue += posValue
    totalCost += pos.totalCost
  })

  holdingsValue = Math.round(holdingsValue * 100) / 100
  const totalEquity = Math.round((account.cash + holdingsValue) * 100) / 100
  const unrealizedPnl = Math.round((holdingsValue - totalCost) * 100) / 100
  const totalPnl = Math.round((totalEquity - account.startingBalance) * 100) / 100
  const totalPnlPercent =
    account.startingBalance > 0
      ? Math.round((totalPnl / account.startingBalance) * 10000) / 100
      : 0

  return {
    totalEquity,
    holdingsValue,
    unrealizedPnl,
    totalPnl,
    totalPnlPercent,
  }
}
