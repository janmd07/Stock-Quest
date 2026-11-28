import { AlertCircle, AlertTriangle, Layers, Percent, Trash2 } from 'lucide-react'
import { SECTOR_COLORS } from '@/data/stocks'
import { MAX_STOCK_ALLOCATION_PERCENT, VIRTUAL_BUDGET, type CalculatedHolding } from '@/lib/portfolioMath'

interface SelectedHoldingsProps {
  holdings: CalculatedHolding[]
  onUpdateAllocation: (symbol: string, percentage: number) => void
  onRemoveStock: (symbol: string) => void
  onClearAll: () => void
}

export function SelectedHoldings({
  holdings,
  onUpdateAllocation,
  onRemoveStock,
  onClearAll,
}: SelectedHoldingsProps) {
  const handlePercentageChange = (symbol: string, rawVal: string) => {
    const val = parseFloat(rawVal)
    if (isNaN(val)) {
      onUpdateAllocation(symbol, 0)
    } else {
      onUpdateAllocation(symbol, Math.max(0, Math.min(100, Math.round(val * 10) / 10)))
    }
  }

  const handleDollarChange = (symbol: string, rawDollars: string) => {
    const dollars = parseFloat(rawDollars)
    if (isNaN(dollars)) {
      onUpdateAllocation(symbol, 0)
    } else {
      const pct = (dollars / VIRTUAL_BUDGET) * 100
      onUpdateAllocation(symbol, Math.max(0, Math.min(100, Math.round(pct * 10) / 10)))
    }
  }

  return (
    <div className="holo flex h-full flex-col rounded-xl border border-white/10 p-4 sm:p-5 shadow-card">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <Layers className="h-4 w-4 text-brand-soft" />
            <h2 className="display text-base font-bold uppercase tracking-wider text-white">
              Selected Portfolio Holdings
            </h2>
          </div>
          <p className="mt-0.5 text-xs text-ink-muted">
            Configure target weights. Max 25% allocation per individual stock.
          </p>
        </div>

        {holdings.length > 0 && (
          <button
            type="button"
            onClick={onClearAll}
            className="flex items-center gap-1 rounded border border-white/10 px-2 py-1 text-[10px] mono text-loss hover:bg-loss/10 transition-colors"
          >
            <Trash2 className="h-3 w-3" />
            Clear All
          </button>
        )}
      </div>

      {/* Holdings List or Empty State */}
      <div className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1 max-h-[580px]">
        {holdings.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/10 p-8 text-center sm:py-16">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-night-950 text-cyan-300">
              <Layers className="h-6 w-6" />
            </div>
            <h3 className="display mt-4 text-base font-bold uppercase text-white">
              No Stocks Selected Yet
            </h3>
            <p className="mt-1 max-w-sm text-xs text-ink-2">
              Browse the Simulated Stock Universe on the left and click &ldquo;+ Add&rdquo; to begin assembling your portfolio.
            </p>
            <span className="mono mt-4 rounded border border-cyan-400/20 bg-cyan-400/5 px-2.5 py-1 text-[10px] text-cyan-200">
              Virtual Budget: $100,000 // 5+ stocks recommended
            </span>
          </div>
        ) : (
          holdings.map((h) => {
            const hasError = h.isOverMax || h.isNegative

            return (
              <div
                key={h.stock.symbol}
                className={`relative rounded-xl border p-4 transition-all ${
                  hasError
                    ? 'border-loss/60 bg-loss/[0.04] shadow-[0_0_15px_rgba(251,113,133,0.15)]'
                    : 'border-white/10 bg-night-950/80 hover:border-white/20'
                }`}
              >
                {/* Stock Row Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="flex h-9 w-9 items-center justify-center rounded-lg font-bold text-xs"
                      style={{
                        backgroundColor: `${SECTOR_COLORS[h.stock.sector]}18`,
                        color: SECTOR_COLORS[h.stock.sector],
                        border: `1px solid ${SECTOR_COLORS[h.stock.sector]}40`,
                      }}
                    >
                      {h.stock.symbol.slice(0, 3)}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="display text-sm font-bold uppercase text-white">
                          {h.stock.symbol}
                        </span>
                        <span className="mono text-[10px] text-ink-muted">
                          ${h.stock.simulatedPrice.toFixed(2)} / unit
                        </span>
                      </div>
                      <p className="text-xs text-ink-2 truncate max-w-[200px] sm:max-w-xs">
                        {h.stock.name}
                      </p>
                    </div>
                  </div>

                  {/* Remove Button */}
                  <button
                    type="button"
                    onClick={() => onRemoveStock(h.stock.symbol)}
                    aria-label={`Remove ${h.stock.symbol}`}
                    className="rounded-lg p-1.5 text-ink-muted hover:bg-loss/15 hover:text-loss transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {/* Allocation Controls: Percentage & Dollar Value */}
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {/* Percentage Input */}
                  <div>
                    <label
                      htmlFor={`pct-${h.stock.symbol}`}
                      className="mono flex items-center justify-between text-[10px] uppercase tracking-wider text-ink-muted"
                    >
                      <span>Weight (%)</span>
                      <span className="text-cyan-300">Max {MAX_STOCK_ALLOCATION_PERCENT}%</span>
                    </label>
                    <div className="relative mt-1">
                      <input
                        id={`pct-${h.stock.symbol}`}
                        type="number"
                        min="0"
                        max="100"
                        step="0.5"
                        value={h.percentage}
                        onChange={(e) => handlePercentageChange(h.stock.symbol, e.target.value)}
                        className={`w-full rounded-lg border bg-void py-1.5 pl-3 pr-8 text-xs font-bold text-white focus:outline-none focus:ring-1 ${
                          h.isOverMax
                            ? 'border-loss text-loss focus:border-loss focus:ring-loss'
                            : 'border-white/15 focus:border-cyan-400 focus:ring-cyan-400'
                        }`}
                      />
                      <Percent className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
                    </div>
                  </div>

                  {/* Dollar Value Input */}
                  <div>
                    <label
                      htmlFor={`usd-${h.stock.symbol}`}
                      className="mono flex items-center justify-between text-[10px] uppercase tracking-wider text-ink-muted"
                    >
                      <span>Allocated ($)</span>
                      <span>Shares: {h.shares.toFixed(2)}</span>
                    </label>
                    <div className="relative mt-1">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-ink-muted">
                        $
                      </span>
                      <input
                        id={`usd-${h.stock.symbol}`}
                        type="number"
                        min="0"
                        max={VIRTUAL_BUDGET}
                        step="500"
                        value={Math.round(h.dollarValue)}
                        onChange={(e) => handleDollarChange(h.stock.symbol, e.target.value)}
                        className="w-full rounded-lg border border-white/15 bg-void py-1.5 pl-7 pr-3 text-xs font-bold text-white focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
                      />
                    </div>
                  </div>
                </div>

                {/* Slider */}
                <div className="mt-3">
                  <div className="flex items-center gap-2">
                    <input
                      type="range"
                      min="0"
                      max="35"
                      step="0.5"
                      value={h.percentage}
                      onChange={(e) => handlePercentageChange(h.stock.symbol, e.target.value)}
                      className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-night-900 accent-cyan-400"
                    />
                    <span className="mono num w-10 text-right text-xs font-semibold text-white">
                      {h.percentage.toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex justify-between text-[9px] mono text-ink-muted mt-0.5">
                    <span>0%</span>
                    <span className="text-cyan-300">Target Ceiling (25%)</span>
                    <span>35%</span>
                  </div>
                </div>

                {/* Over-allocation warning banner */}
                {h.isOverMax && (
                  <div className="mt-2.5 flex items-center gap-1.5 rounded-md border border-loss/30 bg-loss/10 p-2 text-[10px] text-loss">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>
                      Exceeds 25% single-stock ceiling by {(h.percentage - 25).toFixed(1)}%. Reduce allocation to restore portfolio validity.
                    </span>
                  </div>
                )}
              </div>
            )
          })
        )}
      </div>

      {/* Footer advice */}
      {holdings.length > 0 && holdings.length < 5 && (
        <div className="mt-3 flex items-center gap-2 rounded-lg border border-amber-400/20 bg-amber-400/5 p-2.5 text-[10px] text-amber-200">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-300" />
          <span>
            <strong>Diversification Advisory:</strong> You have {holdings.length} stock{holdings.length === 1 ? '' : 's'} selected. Adding 5 or more stocks helps boost your Diversification Score.
          </span>
        </div>
      )}
    </div>
  )
}
