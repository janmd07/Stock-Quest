export type OrderType = 'BUY' | 'SELL'

export interface Position {
  symbol: string
  shares: number
  avgEntryPrice: number
  totalCost: number
}

export interface TradeRecord {
  id: string
  timestamp: string
  symbol: string
  type: OrderType
  shares: number
  price: number
  totalValue: number
  realizedPnl?: number
  challengeId?: string
}

export interface Candlestick {
  time: string
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export interface TradingAccount {
  cash: number
  startingBalance: number
  positions: Record<string, Position>
  realizedPnl: number
}

export interface ChallengeDefinition {
  id: string
  title: string
  subtitle: string
  difficulty: 'Novice' | 'Intermediate' | 'Advanced'
  durationSeconds: number
  startingBankroll: number
  targetProfitPercent: number
  maxDrawdownPercent: number
  minTradesRequired: number
  description: string
  objective: string
  riskConstraint: string
  xpReward: number
}

export interface ActiveChallengeSession {
  challengeId: string
  startTime: number
  expiresAt: number
  startingBankroll: number
  peakEquity: number
  currentEquity: number
  maxObservedDrawdownPct: number
  completedTradesCount: number
  account: TradingAccount
  status: 'ACTIVE' | 'WON' | 'FAILED' | 'ABANDONED'
  failureReason?: string
  completedAt?: string
}
