import { useMemo, useState } from 'react'
import { ArrowDownRight, ArrowUpRight, Clock, FileText, Filter } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import type { OrderType, TradeRecord } from '@/lib/arena/types'

interface TradeHistoryTableProps {
  trades: TradeRecord[]
}

export function TradeHistoryTable({ trades }: TradeHistoryTableProps) {
  const [filterType, setFilterType] = useState<OrderType | 'ALL'>('ALL')
  const [filterSymbol, setFilterSymbol] = useState<string>('ALL')

  const uniqueSymbols = useMemo(() => {
    const set = new Set<string>()
    trades.forEach((t) => set.add(t.symbol))
    return Array.from(set).sort()
  }, [trades])

  const filteredTrades = useMemo(() => {
    return trades.filter((t) => {
      const matchType = filterType === 'ALL' || t.type === filterType
      const matchSymbol = filterSymbol === 'ALL' || t.symbol === filterSymbol
      return matchType && matchSymbol
    })
  }, [trades, filterType, filterSymbol])

  return (
    <div className="holo rounded-xl border border-white/10 p-4 sm:p-5 shadow-card">
      {/* Header & Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-brand-soft" />
          <h3 className="display text-base font-bold uppercase tracking-wider text-white">
            Simulated Trade Ledger
          </h3>
          <Badge tone="cyan">Audit Log</Badge>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-night-950 p-1">
            <Filter className="h-3 w-3 text-ink-muted ml-1" />
            <button
              type="button"
              onClick={() => setFilterType('ALL')}
              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                filterType === 'ALL'
                  ? 'bg-cyan-400/20 text-cyan-200'
                  : 'text-ink-muted hover:text-white'
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setFilterType('BUY')}
              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                filterType === 'BUY'
                  ? 'bg-gain/20 text-gain'
                  : 'text-ink-muted hover:text-white'
              }`}
            >
              Buys
            </button>
            <button
              type="button"
              onClick={() => setFilterType('SELL')}
              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                filterType === 'SELL'
                  ? 'bg-loss/20 text-loss'
                  : 'text-ink-muted hover:text-white'
              }`}
            >
              Sells
            </button>
          </div>

          {/* Symbol Filter */}
          {uniqueSymbols.length > 0 && (
            <select
              value={filterSymbol}
              onChange={(e) => setFilterSymbol(e.target.value)}
              className="rounded-lg border border-white/15 bg-night-950 px-2 py-1 text-[11px] font-bold text-white focus:outline-none"
            >
              <option value="ALL">All Assets</option>
              {uniqueSymbols.map((sym) => (
                <option key={sym} value={sym}>
                  {sym}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Trade Ledger Table */}
      <div className="mt-4 overflow-x-auto max-h-72">
        {filteredTrades.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <Clock className="h-7 w-7 text-ink-muted/40" />
            <p className="mt-2 text-xs font-semibold text-white">No Matching Trade Records</p>
            <p className="mt-0.5 text-[11px] text-ink-muted">
              Executed orders will be chronologically logged here.
            </p>
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 mono text-[10px] uppercase tracking-wider text-ink-muted">
                <th className="pb-2">Time</th>
                <th className="pb-2">Type</th>
                <th className="pb-2">Asset</th>
                <th className="pb-2 text-right">Shares</th>
                <th className="pb-2 text-right">Fill Price</th>
                <th className="pb-2 text-right">Total Value</th>
                <th className="pb-2 text-right">Realized P/L</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredTrades.map((t) => {
                const isBuy = t.type === 'BUY'
                const pnl = t.realizedPnl

                return (
                  <tr key={t.id} className="hover:bg-white/[0.03] transition-colors">
                    {/* Timestamp */}
                    <td className="py-2.5 mono text-[11px] text-ink-muted">
                      {new Date(t.timestamp).toLocaleTimeString()}
                    </td>

                    {/* Order Type Badge */}
                    <td className="py-2.5">
                      <span
                        className={`mono inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                          isBuy
                            ? 'border border-gain/30 bg-gain/10 text-gain'
                            : 'border border-loss/30 bg-loss/10 text-loss'
                        }`}
                      >
                        {isBuy ? (
                          <ArrowUpRight className="h-3 w-3" />
                        ) : (
                          <ArrowDownRight className="h-3 w-3" />
                        )}
                        {t.type}
                      </span>
                    </td>

                    {/* Asset Symbol */}
                    <td className="py-2.5 display font-bold uppercase text-white">
                      {t.symbol}
                    </td>

                    {/* Quantity */}
                    <td className="py-2.5 text-right mono font-semibold text-white">
                      {t.shares.toLocaleString()}
                    </td>

                    {/* Execution Price */}
                    <td className="py-2.5 text-right mono text-ink-2">
                      ${t.price.toFixed(2)}
                    </td>

                    {/* Total Value */}
                    <td className="py-2.5 text-right mono font-semibold text-white">
                      ${t.totalValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>

                    {/* Realized P/L */}
                    <td className="py-2.5 text-right mono">
                      {pnl !== undefined ? (
                        <span
                          className={`font-bold ${
                            pnl >= 0 ? 'text-gain' : 'text-loss'
                          }`}
                        >
                          {pnl >= 0 ? '+' : ''}${pnl.toFixed(2)}
                        </span>
                      ) : (
                        <span className="text-ink-muted">—</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
