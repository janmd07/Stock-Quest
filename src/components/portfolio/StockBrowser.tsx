import { useMemo, useState } from 'react'
import { Check, Plus, Search, Sparkles, X } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { ALL_SECTORS, DEMO_STOCKS, SECTOR_COLORS, type Sector, type StockItem } from '@/data/stocks'

interface StockBrowserProps {
  selectedSymbols: string[]
  onAddStock: (stock: StockItem) => void
}

const RISK_BADGES: Record<StockItem['risk'], { tone: 'cyan' | 'blue' | 'amber' | 'violet'; label: string }> = {
  Low: { tone: 'cyan', label: 'Low Risk' },
  Moderate: { tone: 'blue', label: 'Mod Risk' },
  High: { tone: 'amber', label: 'High Risk' },
  'Very High': { tone: 'violet', label: 'V. High Risk' },
}

export function StockBrowser({ selectedSymbols, onAddStock }: StockBrowserProps) {
  const [search, setSearch] = useState('')
  const [selectedSector, setSelectedSector] = useState<Sector | 'All'>('All')

  const filteredStocks = useMemo(() => {
    return DEMO_STOCKS.filter((stock) => {
      const matchesSearch =
        stock.symbol.toLowerCase().includes(search.toLowerCase()) ||
        stock.name.toLowerCase().includes(search.toLowerCase())
      const matchesSector =
        selectedSector === 'All' || stock.sector === selectedSector
      return matchesSearch && matchesSector
    })
  }, [search, selectedSector])

  const selectedSet = useMemo(() => new Set(selectedSymbols.map((s) => s.toUpperCase())), [selectedSymbols])

  return (
    <div className="holo flex h-full flex-col rounded-xl border border-white/10 p-4 sm:p-5 shadow-card">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-cyan-300" />
          <h2 className="display text-base font-bold uppercase tracking-wider text-white">
            Simulated Stock Universe
          </h2>
        </div>
        <span className="mono text-[10px] text-ink-muted">
          {filteredStocks.length} of {DEMO_STOCKS.length} Assets
        </span>
      </div>

      {/* Search Input */}
      <div className="mt-3 relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by company or ticker (e.g. NVDA, Apple)..."
          className="w-full rounded-lg border border-white/10 bg-night-950/90 py-2 pl-9 pr-9 text-xs text-white placeholder-ink-muted focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch('')}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-white"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Sector Filter Pills */}
      <div className="mt-3 flex flex-wrap gap-1.5 pb-2">
        <button
          type="button"
          onClick={() => setSelectedSector('All')}
          className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
            selectedSector === 'All'
              ? 'bg-cyan-400/20 text-cyan-200 border border-cyan-400/40 shadow-sm'
              : 'border border-white/5 bg-night-950/60 text-ink-muted hover:text-white'
          }`}
        >
          All Sectors
        </button>
        {ALL_SECTORS.map((sec) => {
          const isSelected = selectedSector === sec
          return (
            <button
              key={sec}
              type="button"
              onClick={() => setSelectedSector(sec)}
              className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                isSelected
                  ? 'border shadow-sm'
                  : 'border border-white/5 bg-night-950/60 text-ink-muted hover:text-white'
              }`}
              style={{
                borderColor: isSelected ? SECTOR_COLORS[sec] : undefined,
                color: isSelected ? SECTOR_COLORS[sec] : undefined,
                backgroundColor: isSelected ? `${SECTOR_COLORS[sec]}18` : undefined,
              }}
            >
              {sec}
            </button>
          )
        })}
      </div>

      {/* Stock Cards List */}
      <div className="mt-2 flex-1 space-y-2.5 overflow-y-auto pr-1 max-h-[580px]">
        {filteredStocks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <Search className="h-8 w-8 text-ink-muted/40" />
            <p className="mt-3 text-xs font-semibold text-white">No simulated stocks found</p>
            <p className="mt-1 text-[11px] text-ink-muted">
              Try adjusting your search query or clear the active sector filter.
            </p>
          </div>
        ) : (
          filteredStocks.map((stock) => {
            const isSelected = selectedSet.has(stock.symbol.toUpperCase())
            const riskInfo = RISK_BADGES[stock.risk]

            return (
              <div
                key={stock.symbol}
                className={`group relative rounded-lg border p-3 transition-all ${
                  isSelected
                    ? 'border-cyan-400/40 bg-cyan-950/20'
                    : 'border-white/10 bg-night-950/70 hover:border-white/20 hover:bg-night-900/60'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  {/* Stock Symbol & Name */}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="display text-sm font-bold uppercase tracking-wider text-white">
                        {stock.symbol}
                      </span>
                      <span
                        className="mono rounded-sm px-1.5 py-0.2 text-[9px] font-medium"
                        style={{
                          backgroundColor: `${SECTOR_COLORS[stock.sector]}15`,
                          color: SECTOR_COLORS[stock.sector],
                          border: `1px solid ${SECTOR_COLORS[stock.sector]}30`,
                        }}
                      >
                        {stock.sector}
                      </span>
                      <Badge tone={riskInfo.tone} className="py-0 px-1 text-[8px]">
                        {riskInfo.label}
                      </Badge>
                    </div>

                    <p className="mt-0.5 truncate text-xs text-ink-2 font-medium">
                      {stock.name}
                    </p>
                  </div>

                  {/* Simulated Price & Add Action */}
                  <div className="flex flex-col items-end shrink-0">
                    <div className="text-right">
                      <span className="mono num text-xs font-bold text-white">
                        ${stock.simulatedPrice.toFixed(2)}
                      </span>
                      <span className="mono block text-[8px] uppercase tracking-wider text-ink-muted">
                        Sim Price
                      </span>
                    </div>

                    <button
                      type="button"
                      disabled={isSelected}
                      onClick={() => onAddStock(stock)}
                      className={`mt-2 flex items-center gap-1 rounded px-2 py-1 text-[10px] font-semibold uppercase tracking-wider transition-all ${
                        isSelected
                          ? 'border border-cyan-400/30 bg-cyan-400/10 text-cyan-300 cursor-default'
                          : 'border border-white/20 bg-white/[0.06] text-white hover:border-cyan-300 hover:bg-cyan-300/15'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <Check className="h-3 w-3 text-cyan-300" />
                          <span>Added</span>
                        </>
                      ) : (
                        <>
                          <Plus className="h-3 w-3" />
                          <span>Add</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Short description */}
                <p className="mt-2 text-[11px] text-ink-muted leading-relaxed line-clamp-2">
                  {stock.description}
                </p>
              </div>
            )
          })
        )}
      </div>

      <div className="mt-3 border-t border-white/5 pt-2 text-center">
        <span className="mono text-[9px] uppercase tracking-wider text-ink-muted">
          All equity valuations represent fixed demo values // Not real financial assets
        </span>
      </div>
    </div>
  )
}
