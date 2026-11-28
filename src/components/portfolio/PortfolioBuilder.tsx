import { useMemo, useState } from 'react'
import { ArrowLeft, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/Button'
import type { StockItem } from '@/data/stocks'
import {
  calculateHoldings,
  calculatePortfolioAnalytics,
  MAX_STOCK_ALLOCATION_PERCENT,
  validatePortfolio,
} from '@/lib/portfolioMath'
import {
  createDefaultPortfolio,
  deletePortfolio,
  getLastActivePortfolioId,
  hasAwardedCompletionXP,
  loadAllPortfolios,
  markCompletionXPAwarded,
  savePortfolio,
  type SavedPortfolio,
} from '@/lib/portfolioStorage'
import { BudgetBar } from './BudgetBar'
import { CompletionModal } from './CompletionModal'
import { PortfolioAnalytics } from './PortfolioAnalytics'
import { PortfolioSummary } from './PortfolioSummary'
import { SavedPortfoliosModal } from './SavedPortfoliosModal'
import { SelectedHoldings } from './SelectedHoldings'
import { StockBrowser } from './StockBrowser'

interface PortfolioBuilderProps {
  onReturnToDashboard: () => void
  onAwardXP?: (amount: number) => void
}

export function PortfolioBuilder({ onReturnToDashboard, onAwardXP }: PortfolioBuilderProps) {
  // Load saved portfolios
  const [portfolios, setPortfolios] = useState<SavedPortfolio[]>(loadAllPortfolios)
  const [activePortfolioId, setActivePortfolioId] = useState<string>(() => {
    const lastId = getLastActivePortfolioId()
    const found = loadAllPortfolios().find((p) => p.id === lastId)
    return found ? found.id : loadAllPortfolios()[0]?.id || 'default'
  })

  // Active portfolio state
  const activePortfolio = useMemo(() => {
    return portfolios.find((p) => p.id === activePortfolioId) || portfolios[0] || createDefaultPortfolio()
  }, [portfolios, activePortfolioId])

  const [allocations, setAllocations] = useState<Record<string, number>>(activePortfolio.allocations || {})
  const [portfolioName, setPortfolioName] = useState<string>(activePortfolio.name || 'My Portfolio')

  // Modals state
  const [isManageModalOpen, setIsManageModalOpen] = useState(false)
  const [isCompletionModalOpen, setIsCompletionModalOpen] = useState(false)
  const [isFirstTimeCompletion, setIsFirstTimeCompletion] = useState(false)

  // Real-time calculations
  const holdings = useMemo(() => calculateHoldings(allocations), [allocations])
  const validation = useMemo(() => validatePortfolio(allocations), [allocations])
  const analytics = useMemo(() => calculatePortfolioAnalytics(allocations), [allocations])

  // --- Handlers ---
  const handleAddStock = (stock: StockItem) => {
    if (allocations[stock.symbol] !== undefined) {
      toast.info(`${stock.symbol} is already in your portfolio.`)
      return
    }

    // Default allocation for newly added stock (e.g. 15% or remaining cash up to 25%)
    const remaining = Math.max(0, 100 - validation.totalAllocationPercentage)
    const initialAllocation = Math.min(MAX_STOCK_ALLOCATION_PERCENT, remaining > 5 ? 15 : remaining)

    const next = { ...allocations, [stock.symbol]: initialAllocation }
    setAllocations(next)
    toast.success(`Added ${stock.symbol} (${stock.name})`, {
      description: `Default weight set to ${initialAllocation}%. Adjust with slider or input.`,
    })
  }

  const handleUpdateAllocation = (symbol: string, percentage: number) => {
    setAllocations((prev) => ({
      ...prev,
      [symbol]: percentage,
    }))
  }

  const handleRemoveStock = (symbol: string) => {
    setAllocations((prev) => {
      const copy = { ...prev }
      delete copy[symbol]
      return copy
    })
    toast(`Removed ${symbol} from portfolio`)
  }

  const handleClearAll = () => {
    setAllocations({})
    toast('All selected holdings cleared')
  }

  const handleAutoBalance = () => {
    const symbols = Object.keys(allocations)
    if (symbols.length === 0) {
      toast.error('Select stocks first to auto-balance.')
      return
    }

    // Each stock gets an equal share of 100%, capped at 25% max per stock rule
    const count = symbols.length
    const equalShare = Math.min(MAX_STOCK_ALLOCATION_PERCENT, Math.floor((100 / count) * 10) / 10)

    const next: Record<string, number> = {}
    symbols.forEach((sym) => {
      next[sym] = equalShare
    })

    setAllocations(next)
    toast.success('Portfolio auto-balanced evenly', {
      description: `${equalShare}% allocated per stock across ${count} assets (within 25% ceiling).`,
    })
  }

  const handleSave = () => {
    const updated: SavedPortfolio = {
      ...activePortfolio,
      name: portfolioName,
      allocations,
      diversificationScore: analytics.diversificationScore,
      riskCategory: analytics.riskCategory,
    }
    savePortfolio(updated)
    setPortfolios(loadAllPortfolios())
    toast.success(`Saved "${portfolioName}" to local storage`)
  }

  const handleCreateNewPortfolio = () => {
    const fresh = createDefaultPortfolio()
    fresh.allocations = {}
    fresh.name = `Portfolio #${portfolios.length + 1}`
    savePortfolio(fresh)
    setPortfolios(loadAllPortfolios())
    setActivePortfolioId(fresh.id)
    setAllocations({})
    setPortfolioName(fresh.name)
    toast.success('Created new portfolio template')
  }

  const handleLoadPortfolio = (id: string) => {
    setActivePortfolioId(id)
    const p = portfolios.find((item) => item.id === id)
    if (p) {
      setAllocations(p.allocations || {})
      setPortfolioName(p.name)
      toast(`Loaded portfolio: ${p.name}`)
    }
  }

  const handleRenamePortfolio = (id: string, newName: string) => {
    const target = portfolios.find((p) => p.id === id)
    if (target) {
      const updated = { ...target, name: newName }
      savePortfolio(updated)
      setPortfolios(loadAllPortfolios())
      if (id === activePortfolioId) {
        setPortfolioName(newName)
      }
      toast.success(`Renamed to "${newName}"`)
    }
  }

  const handleDeletePortfolio = (id: string) => {
    const remaining = deletePortfolio(id)
    setPortfolios(remaining)
    if (remaining.length > 0) {
      const nextActive = remaining[0]
      setActivePortfolioId(nextActive.id)
      setAllocations(nextActive.allocations || {})
      setPortfolioName(nextActive.name)
    }
    toast('Portfolio deleted from local storage')
  }

  const handleComplete = () => {
    if (!validation.canComplete) {
      toast.error('Cannot complete portfolio', {
        description: validation.errors[0] || 'Please fix validation issues first.',
      })
      return
    }

    const firstTime = !hasAwardedCompletionXP(activePortfolio.id)
    setIsFirstTimeCompletion(firstTime)

    if (firstTime) {
      markCompletionXPAwarded(activePortfolio.id)
      if (onAwardXP) onAwardXP(350)
    }

    // Save as completed
    const updated: SavedPortfolio = {
      ...activePortfolio,
      name: portfolioName,
      allocations,
      completed: true,
      completedAt: new Date().toISOString(),
      diversificationScore: analytics.diversificationScore,
      riskCategory: analytics.riskCategory,
    }
    savePortfolio(updated)
    setPortfolios(loadAllPortfolios())

    setIsCompletionModalOpen(true)
  }

  return (
    <div className="space-y-6">
      {/* Navigation & Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <button
            type="button"
            onClick={onReturnToDashboard}
            className="group inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-muted hover:text-cyan-300 transition-colors mb-2"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
            <span>Return to Dashboard</span>
          </button>

          <h1 className="display text-2xl font-bold uppercase tracking-wide text-white sm:text-3xl">
            Portfolio <span className="text-gradient">Builder</span>
          </h1>
          <p className="mt-1 text-xs text-ink-2 max-w-xl">
            Construct and test diversified virtual stock allocations against risk and concentration constraints.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={handleSave}>
            Save Changes
          </Button>
          <Button onClick={handleComplete} disabled={!validation.canComplete}>
            <Sparkles className="h-4 w-4" />
            Complete Portfolio
          </Button>
        </div>
      </div>

      {/* 1. Virtual Budget Bar HUD */}
      <BudgetBar
        investedDollars={analytics.investedDollars}
        investedPercentage={analytics.investedPercentage}
        remainingCashDollars={analytics.remainingCashDollars}
        remainingCashPercentage={analytics.remainingCashPercentage}
        stockCount={holdings.length}
        isValid={validation.isValid}
      />

      {/* 2. Portfolio Summary & Actions Bar */}
      <PortfolioSummary
        portfolioId={activePortfolioId}
        portfolioName={portfolioName}
        allocations={allocations}
        onRename={(name) => {
          setPortfolioName(name)
          handleSave()
        }}
        validation={validation}
        analytics={analytics}
        onSave={handleSave}
        onOpenManageModal={() => setIsManageModalOpen(true)}
        onNewPortfolio={handleCreateNewPortfolio}
        onAutoBalance={handleAutoBalance}
        onComplete={handleComplete}
      />

      {/* 3. Main Workspace Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Stock Browser (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <StockBrowser
            selectedSymbols={Object.keys(allocations)}
            onAddStock={handleAddStock}
          />
        </div>

        {/* Right Column: Selected Holdings & Sliders (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <SelectedHoldings
            holdings={holdings}
            onUpdateAllocation={handleUpdateAllocation}
            onRemoveStock={handleRemoveStock}
            onClearAll={handleClearAll}
          />

          {/* Live Portfolio Analytics */}
          <PortfolioAnalytics analytics={analytics} />
        </div>
      </div>

      {/* Modals */}
      <SavedPortfoliosModal
        isOpen={isManageModalOpen}
        onClose={() => setIsManageModalOpen(false)}
        portfolios={portfolios}
        activePortfolioId={activePortfolioId}
        onLoadPortfolio={handleLoadPortfolio}
        onRenamePortfolio={handleRenamePortfolio}
        onDeletePortfolio={handleDeletePortfolio}
        onCreateNewPortfolio={handleCreateNewPortfolio}
      />

      <CompletionModal
        isOpen={isCompletionModalOpen}
        onClose={() => setIsCompletionModalOpen(false)}
        portfolioName={portfolioName}
        analytics={analytics}
        stockCount={holdings.length}
        isFirstTimeCompletion={isFirstTimeCompletion}
        onReturnToDashboard={onReturnToDashboard}
      />
    </div>
  )
}
