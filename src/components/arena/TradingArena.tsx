import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { toast } from 'sonner'
import { DEMO_STOCKS, type StockItem } from '@/data/stocks'
import {
  ARENA_CHALLENGES,
  createChallengeSession,
  evaluateChallenge,
} from '@/lib/arena/challenges'
import {
  initializeMarketState,
  tickMarketState,
  type MarketState,
} from '@/lib/arena/marketEngine'
import {
  calculateAccountValuation,
  executeBuyOrder,
  executeSellOrder,
} from '@/lib/arena/orderEngine'
import {
  hasAwardedChallengeXP,
  loadActiveChallengeSession,
  loadArenaAccount,
  loadTradeHistory,
  markChallengeXPAwarded,
  recordTrade,
  resetArenaSimulation,
  saveActiveChallengeSession,
  saveArenaAccount,
} from '@/lib/arena/arenaStorage'
import type { ActiveChallengeSession, ChallengeDefinition, OrderType, TradeRecord, TradingAccount } from '@/lib/arena/types'
import { ArenaHeader } from './ArenaHeader'
import { ArenaLeaderboard } from './ArenaLeaderboard'
import { ChallengeActiveHUD } from './ChallengeActiveHUD'
import { ChallengeCompletionModal } from './ChallengeCompletionModal'
import { ChallengeSelector } from './ChallengeSelector'
import { OrderForm } from './OrderForm'
import { PositionsTable } from './PositionsTable'
import { ResetConfirmModal } from './ResetConfirmModal'
import { TradeHistoryTable } from './TradeHistoryTable'
import { TradingChart } from './TradingChart'

interface TradingArenaProps {
  onReturnToDashboard: () => void
  onAwardXP?: (amount: number) => void
}

export function TradingArena({ onReturnToDashboard, onAwardXP }: TradingArenaProps) {
  // 1. Market State
  const [marketState, setMarketState] = useState<MarketState>(initializeMarketState)
  const [selectedStock, setSelectedStock] = useState<StockItem>(DEMO_STOCKS[0])
  const [isPaused, setIsPaused] = useState(false)
  const [tickInterval, setTickInterval] = useState(2000) // 2s default

  // 2. Free-Play Account State
  const [freeAccount, setFreeAccount] = useState<TradingAccount>(loadArenaAccount)
  const [trades, setTrades] = useState<TradeRecord[]>(loadTradeHistory)

  // 3. Challenge Mode State
  const [activeChallenge, setActiveChallenge] = useState<ActiveChallengeSession | null>(loadActiveChallengeSession)
  const [isFirstTimeClaim, setIsFirstTimeClaim] = useState(false)
  const [showResetModal, setShowResetModal] = useState(false)

  // Active account in use (isolated challenge vs free-play)
  const isChallengeMode = activeChallenge !== null && activeChallenge.status === 'ACTIVE'
  const currentAccount = isChallengeMode ? activeChallenge.account : freeAccount

  // Calculations
  const currentPrice = marketState.prices[selectedStock.symbol] || selectedStock.simulatedPrice
  const priceChange = marketState.priceChanges[selectedStock.symbol] || 0
  const candles = marketState.candleHistory[selectedStock.symbol] || []

  const valuation = useMemo(() => {
    return calculateAccountValuation(currentAccount, marketState.prices)
  }, [currentAccount, marketState.prices])

  // --- Challenge Finish Handler ---
  const handleChallengeFinished = useCallback((session: ActiveChallengeSession) => {
    setActiveChallenge(session)
    saveActiveChallengeSession(session)

    if (session.status === 'WON') {
      const def = ARENA_CHALLENGES.find((c) => c.id === session.challengeId)
      const firstTime = !hasAwardedChallengeXP(session.challengeId)
      setIsFirstTimeClaim(firstTime)

      if (firstTime) {
        markChallengeXPAwarded(session.challengeId)
        if (onAwardXP && def) {
          onAwardXP(def.xpReward)
        }
      }

      toast.success(`Challenge Conquered: ${def?.title || 'Victory'}!`, {
        description: `Target hit! +${def?.xpReward || 250} XP awarded to DemoStrategist.`,
      })
    } else if (session.status === 'FAILED') {
      toast.error('Challenge Terminated', {
        description: session.failureReason || 'Risk parameters breached or time ran out.',
      })
    }
  }, [onAwardXP])

  // --- Clock Tick Effect ---
  const activeChallengeRef = useRef(activeChallenge)
  useEffect(() => {
    activeChallengeRef.current = activeChallenge
  }, [activeChallenge])

  const handleChallengeFinishedRef = useRef(handleChallengeFinished)
  useEffect(() => {
    handleChallengeFinishedRef.current = handleChallengeFinished
  }, [handleChallengeFinished])

  useEffect(() => {
    if (isPaused) return

    const timer = setInterval(() => {
      setMarketState((prev) => {
        const next = tickMarketState(prev)

        // Evaluate challenge progression if active
        if (activeChallengeRef.current && activeChallengeRef.current.status === 'ACTIVE') {
          const chVal = calculateAccountValuation(activeChallengeRef.current.account, next.prices)
          const evaluated = evaluateChallenge(activeChallengeRef.current, chVal.totalEquity)

          if (evaluated.status !== 'ACTIVE') {
            handleChallengeFinishedRef.current(evaluated)
          } else {
            setActiveChallenge(evaluated)
            saveActiveChallengeSession(evaluated)
          }
        }

        return next
      })
    }, tickInterval)

    return () => clearInterval(timer)
  }, [isPaused, tickInterval])

  // --- Order Execution ---
  const handleExecuteOrder = (symbol: string, type: OrderType, shares: number) => {
    const price = marketState.prices[symbol] || currentPrice
    const challengeId = isChallengeMode ? activeChallenge.challengeId : undefined

    try {
      if (type === 'BUY') {
        const { updatedAccount, trade } = executeBuyOrder(
          currentAccount,
          symbol,
          shares,
          price,
          challengeId,
        )

        if (isChallengeMode && activeChallenge) {
          const updatedSession: ActiveChallengeSession = {
            ...activeChallenge,
            completedTradesCount: activeChallenge.completedTradesCount + 1,
            account: updatedAccount,
          }
          setActiveChallenge(updatedSession)
          saveActiveChallengeSession(updatedSession)
        } else {
          setFreeAccount(updatedAccount)
          saveArenaAccount(updatedAccount)
        }

        const nextTrades = recordTrade(trade)
        setTrades(nextTrades)
        toast.success(`Bought ${shares} shares of ${symbol} at $${price.toFixed(2)}`, {
          description: `Total simulated order value: $${trade.totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
        })
      } else {
        const { updatedAccount, trade, realizedPnl } = executeSellOrder(
          currentAccount,
          symbol,
          shares,
          price,
          challengeId,
        )

        if (isChallengeMode && activeChallenge) {
          const updatedSession: ActiveChallengeSession = {
            ...activeChallenge,
            completedTradesCount: activeChallenge.completedTradesCount + 1,
            account: updatedAccount,
          }
          setActiveChallenge(updatedSession)
          saveActiveChallengeSession(updatedSession)
        } else {
          setFreeAccount(updatedAccount)
          saveArenaAccount(updatedAccount)
        }

        const nextTrades = recordTrade(trade)
        setTrades(nextTrades)

        const pnlStr = `${realizedPnl >= 0 ? '+' : ''}$${realizedPnl.toFixed(2)}`
        toast(
          `Sold ${shares} shares of ${symbol} at $${price.toFixed(2)} (${pnlStr} Realized P/L)`,
          {
            description: `Order value: $${trade.totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
          },
        )
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Order failed'
      toast.error('Order Execution Rejected', { description: msg })
    }
  }

  // --- Challenge Actions ---
  const handleStartChallenge = (def: ChallengeDefinition) => {
    const session = createChallengeSession(def)
    setActiveChallenge(session)
    saveActiveChallengeSession(session)
    toast.success(`Challenge Started: ${def.title}`, {
      description: `Starting with isolated $${def.startingBankroll.toLocaleString()} bankroll. Timer is running!`,
    })
  }

  const handleAbandonChallenge = () => {
    setActiveChallenge(null)
    saveActiveChallengeSession(null)
    toast('Exited challenge mode. Returned to Free-Play sandbox.')
  }

  const handleRetryChallenge = () => {
    if (!activeChallenge) return
    const def = ARENA_CHALLENGES.find((c) => c.id === activeChallenge.challengeId)
    if (def) {
      handleStartChallenge(def)
    }
  }

  // --- Reset Simulation Account ---
  const handleConfirmReset = () => {
    const fresh = resetArenaSimulation()
    setFreeAccount(fresh)
    setTrades([])
    toast.success('Simulation Reset: Account balance restored to $100,000.00 virtual funds.')
  }

  const handleSelectFromHolding = (symbol: string) => {
    const found = DEMO_STOCKS.find((s) => s.symbol === symbol)
    if (found) {
      setSelectedStock(found)
      window.scrollTo({ top: 120, behavior: 'smooth' })
    }
  }

  return (
    <div className="space-y-6">
      {/* 1. Header & Global Metrics HUD */}
      <ArenaHeader
        cash={currentAccount.cash}
        totalEquity={valuation.totalEquity}
        unrealizedPnl={valuation.unrealizedPnl}
        realizedPnl={currentAccount.realizedPnl}
        totalPnlPercent={valuation.totalPnlPercent}
        positionsCount={Object.keys(currentAccount.positions).length}
        isPaused={isPaused}
        tickInterval={tickInterval}
        isChallengeMode={isChallengeMode}
        onTogglePause={() => setIsPaused((v) => !v)}
        onChangeTickInterval={setTickInterval}
        onReturnToDashboard={onReturnToDashboard}
        onRequestReset={() => setShowResetModal(true)}
      />

      {/* 2. Challenge Active HUD (if in challenge mode) */}
      {isChallengeMode && activeChallenge && (
        <ChallengeActiveHUD
          session={activeChallenge}
          onAbandon={handleAbandonChallenge}
        />
      )}

      {/* 3. Main Trading Surface (Chart & Order Form) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Interactive Chart (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <TradingChart
            stock={selectedStock}
            candles={candles}
            currentPrice={currentPrice}
            priceChange={priceChange}
            isPaused={isPaused}
          />

          {/* Open Positions Table */}
          <PositionsTable
            positions={currentAccount.positions}
            prices={marketState.prices}
            totalEquity={valuation.totalEquity}
            onSellPosition={handleSelectFromHolding}
          />
        </div>

        {/* Right Column: Order Form & Leaderboard (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <OrderForm
            stock={selectedStock}
            allStocks={DEMO_STOCKS}
            currentPrice={currentPrice}
            account={currentAccount}
            onSelectStock={setSelectedStock}
            onExecuteOrder={handleExecuteOrder}
          />

          {/* Performance & Community Ranking */}
          <ArenaLeaderboard
            startingBalance={currentAccount.startingBalance}
            totalEquity={valuation.totalEquity}
            trades={trades}
          />
        </div>
      </div>

      {/* 4. Challenge Launcher Carousel (when not in challenge mode) */}
      {!isChallengeMode && (
        <ChallengeSelector onStartChallenge={handleStartChallenge} />
      )}

      {/* 5. Trade History Ledger */}
      <TradeHistoryTable trades={trades} />

      {/* Modals */}
      <ResetConfirmModal
        isOpen={showResetModal}
        onClose={() => setShowResetModal(false)}
        onConfirmReset={handleConfirmReset}
      />

      <ChallengeCompletionModal
        session={activeChallenge}
        isFirstTimeClaim={isFirstTimeClaim}
        onClose={() => {
          setActiveChallenge(null)
          saveActiveChallengeSession(null)
        }}
        onRetry={handleRetryChallenge}
        onReturnToDashboard={onReturnToDashboard}
      />
    </div>
  )
}
