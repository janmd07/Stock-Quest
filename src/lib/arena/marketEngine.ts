import { DEMO_STOCKS, type StockItem } from '@/data/stocks'
import type { Candlestick } from './types'

export interface MarketState {
  prices: Record<string, number>
  previousPrices: Record<string, number>
  priceChanges: Record<string, number> // % change
  candleHistory: Record<string, Candlestick[]>
}

/**
 * Generates an initial historical candlestick series for a given stock based on its simulated base price.
 */
export function generateInitialCandles(stock: StockItem, count = 30): Candlestick[] {
  const candles: Candlestick[] = []
  let currentPrice = stock.simulatedPrice * 0.95 // start slightly lower for an interesting chart
  const volatility = (stock.betaSimulated || 1.0) * 0.012

  const now = Date.now()
  const intervalMs = 60 * 1000 // 1 minute per historical candle

  for (let i = count - 1; i >= 0; i--) {
    const timeStr = new Date(now - i * intervalMs).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })

    // Random walk delta
    const deltaPct = (Math.random() - 0.485) * volatility * 2
    const open = Math.round(currentPrice * 100) / 100
    const close = Math.max(1.0, Math.round(open * (1 + deltaPct) * 100) / 100)
    const high = Math.max(open, close) + Math.round(Math.random() * open * volatility * 100) / 100
    const low = Math.max(0.5, Math.min(open, close) - Math.round(Math.random() * open * volatility * 100) / 100)
    const volume = Math.floor(1000 + Math.random() * 9000)

    candles.push({
      time: timeStr,
      open,
      high,
      low,
      close,
      volume,
    })

    currentPrice = close
  }

  return candles
}

/**
 * Initializes the full market state with starting prices and initial candle buffers.
 */
export function initializeMarketState(): MarketState {
  const prices: Record<string, number> = {}
  const previousPrices: Record<string, number> = {}
  const priceChanges: Record<string, number> = {}
  const candleHistory: Record<string, Candlestick[]> = {}

  DEMO_STOCKS.forEach((stock) => {
    const candles = generateInitialCandles(stock, 35)
    const latestClose = candles[candles.length - 1].close
    prices[stock.symbol] = latestClose
    previousPrices[stock.symbol] = candles[candles.length - 2]?.close || latestClose
    priceChanges[stock.symbol] = Math.round(((latestClose - stock.simulatedPrice) / stock.simulatedPrice) * 1000) / 10
    candleHistory[stock.symbol] = candles
  })

  return {
    prices,
    previousPrices,
    priceChanges,
    candleHistory,
  }
}

/**
 * Calculates a single simulated tick for a stock.
 * Uses bounded Brownian motion scaled by beta and mean-reverting pull toward base price.
 */
export function computeNextPrice(stock: StockItem, currentPrice: number): number {
  const beta = stock.betaSimulated || 1.0
  const volatility = beta * 0.007 // approx 0.7% to 1.5% tick volatility

  // Slight mean reversion pull toward baseline simulated price
  const meanReversion = (stock.simulatedPrice - currentPrice) * 0.02

  // Brownian random shock
  const randomShock = (Math.random() - 0.495) * volatility * currentPrice

  const nextRaw = currentPrice + meanReversion + randomShock

  // Prevent price from ever falling below 1.00 or exploding unreasonably (> 500% baseline)
  const minBound = Math.max(1.0, stock.simulatedPrice * 0.2)
  const maxBound = stock.simulatedPrice * 3.5

  const bounded = Math.max(minBound, Math.min(maxBound, nextRaw))
  return Math.round(bounded * 100) / 100
}

/**
 * Updates market state on a clock tick, updating latest price and pushing/updating latest candle.
 */
export function tickMarketState(state: MarketState): MarketState {
  const newPrices: Record<string, number> = {}
  const newPrevPrices: Record<string, number> = {}
  const newChanges: Record<string, number> = {}
  const newCandles: Record<string, Candlestick[]> = {}

  const currentTimeStr = new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })

  DEMO_STOCKS.forEach((stock) => {
    const sym = stock.symbol
    const currentPrice = state.prices[sym] || stock.simulatedPrice
    const nextPrice = computeNextPrice(stock, currentPrice)

    newPrevPrices[sym] = currentPrice
    newPrices[sym] = nextPrice
    newChanges[sym] = Math.round(((nextPrice - stock.simulatedPrice) / stock.simulatedPrice) * 1000) / 10

    const history = [...(state.candleHistory[sym] || [])]
    const lastCandle = history[history.length - 1]

    // Update existing candle or create a new candle periodically
    if (lastCandle) {
      const updatedCandle: Candlestick = {
        ...lastCandle,
        high: Math.max(lastCandle.high, nextPrice),
        low: Math.min(lastCandle.low, nextPrice),
        close: nextPrice,
        volume: lastCandle.volume + Math.floor(Math.random() * 200 + 50),
      }

      // Keep up to 50 candles in buffer
      if (history.length > 50) {
        history.shift()
      }
      history[history.length - 1] = updatedCandle
    } else {
      history.push({
        time: currentTimeStr,
        open: nextPrice,
        high: nextPrice,
        low: nextPrice,
        close: nextPrice,
        volume: 500,
      })
    }

    newCandles[sym] = history
  })

  return {
    prices: newPrices,
    previousPrices: newPrevPrices,
    priceChanges: newChanges,
    candleHistory: newCandles,
  }
}
