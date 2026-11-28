import { ArrowDownRight, ArrowUpRight, DollarSign, Layers } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { getStockBySymbol } from '@/lib/portfolioMath'
import type { Position } from '@/lib/arena/types'

interface PositionsTableProps {
  positions: Record<string, Position>
  prices: Record<string, number>
  totalEquity: number
  onSellPosition: (symbol: string) => void
}

export function PositionsTable({
  positions,
  prices,
  totalEquity,
  onSellPosition,
}: PositionsTableProps) {
  const positionList = Object.values(positions)

  return (
    <div className="holo rounded-xl border border-white/10 p-4 sm:p-5 shadow-card">
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-cyan-300" />
          <h3 className="display text-base font-bold uppercase tracking-wider text-white">
            Open Portfolio Positions
          </h3>
        </div>
        <Badge tone="violet">
          {positionList.length} Active Asset{positionList.length === 1 ? '' : 's'}
        </Badge>
      </div>

      <div className="mt-4 overflow-x-auto">
        {positionList.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center">
            <DollarSign className="h-8 w-8 text-ink-muted/40" />
            <p className="mt-2 text-xs font-semibold text-white">No Open Positions</p>
            <p className="mt-0.5 text-[11px] text-ink-muted">
              Use the order form above to execute your first simulated trade.
            </p>
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 mono text-[10px] uppercase tracking-wider text-ink-muted">
                <th className="pb-2.5">Asset</th>
                <th className="pb-2.5 text-right">Shares</th>
                <th className="pb-2.5 text-right">Avg Entry</th>
                <th className="pb-2.5 text-right">Current Price</th>
                <th className="pb-2.5 text-right">Position Value</th>
                <th className="pb-2.5 text-right">Unrealized P/L</th>
                <th className="pb-2.5 text-right">Weight</th>
                <th className="pb-2.5 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {positionList.map((pos) => {
                const stock = getStockBySymbol(pos.symbol)
                const currentPrice = prices[pos.symbol] || pos.avgEntryPrice
                const posValue = Math.round(pos.shares * currentPrice * 100) / 100
                const pnlDollars = Math.round((posValue - pos.totalCost) * 100) / 100
                const pnlPercent =
                  pos.totalCost > 0
                    ? Math.round((pnlDollars / pos.totalCost) * 10000) / 100
                    : 0
                const weight =
                  totalEquity > 0
                    ? Math.round((posValue / totalEquity) * 1000) / 10
                    : 0

                const isProfitable = pnlDollars >= 0

                return (
                  <tr
                    key={pos.symbol}
                    className="hover:bg-white/[0.03] transition-colors"
                  >
                    {/* Symbol & Name */}
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <span className="display font-bold uppercase text-white">
                          {pos.symbol}
                        </span>
                        <span className="text-[10px] text-ink-muted hidden md:inline truncate max-w-[120px]">
                          {stock?.name}
                        </span>
                      </div>
                    </td>

                    {/* Shares */}
                    <td className="py-3 text-right mono font-semibold text-white">
                      {pos.shares.toLocaleString()}
                    </td>

                    {/* Avg Entry */}
                    <td className="py-3 text-right mono text-ink-2">
                      ${pos.avgEntryPrice.toFixed(2)}
                    </td>

                    {/* Current Price */}
                    <td className="py-3 text-right mono font-semibold text-white">
                      ${currentPrice.toFixed(2)}
                    </td>

                    {/* Position Value */}
                    <td className="py-3 text-right mono font-bold text-white">
                      ${posValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>

                    {/* Unrealized P/L */}
                    <td className="py-3 text-right mono">
                      <span
                        className={`inline-flex items-center gap-0.5 font-bold ${
                          isProfitable ? 'text-gain' : 'text-loss'
                        }`}
                      >
                        {isProfitable ? (
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        ) : (
                          <ArrowDownRight className="h-3.5 w-3.5" />
                        )}
                        {isProfitable ? '+' : ''}${pnlDollars.toFixed(2)} ({isProfitable ? '+' : ''}{pnlPercent.toFixed(2)}%)
                      </span>
                    </td>

                    {/* Weight */}
                    <td className="py-3 text-right mono text-cyan-300">
                      {weight.toFixed(1)}%
                    </td>

                    {/* Action */}
                    <td className="py-3 text-center">
                      <button
                        type="button"
                        onClick={() => onSellPosition(pos.symbol)}
                        className="rounded border border-loss/30 bg-loss/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-loss hover:bg-loss/20 transition-colors"
                      >
                        Sell
                      </button>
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
