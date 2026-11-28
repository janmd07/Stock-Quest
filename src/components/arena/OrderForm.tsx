import { useMemo, useState } from 'react'
import { AlertCircle, ArrowDownRight, ArrowUpRight, ShieldAlert } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import type { StockItem } from '@/data/stocks'
import { validateOrder } from '@/lib/arena/orderEngine'
import type { OrderType, TradingAccount } from '@/lib/arena/types'
import { TokenizedAssetModal } from '@/components/portfolio/TokenizedAssetModal'

interface OrderFormProps {
  stock: StockItem
  allStocks: StockItem[]
  currentPrice: number
  account: TradingAccount
  onSelectStock: (stock: StockItem) => void
  onExecuteOrder: (symbol: string, type: OrderType, shares: number) => void
}

export function OrderForm({
  stock,
  allStocks,
  currentPrice,
  account,
  onSelectStock,
  onExecuteOrder,
}: OrderFormProps) {
  const [orderType, setOrderType] = useState<OrderType>('BUY')
  const [quantityInput, setQuantityInput] = useState<string>('10')
  const [isTokenizedModalOpen, setIsTokenizedModalOpen] = useState(false)

  const shares = parseFloat(quantityInput) || 0
  const ownedShares = account.positions[stock.symbol]?.shares || 0
  const avgEntryPrice = account.positions[stock.symbol]?.avgEntryPrice || 0

  const validation = useMemo(() => {
    return validateOrder(account, stock.symbol, orderType, shares, currentPrice)
  }, [account, stock.symbol, orderType, shares, currentPrice])

  const maxAffordableShares = useMemo(() => {
    if (currentPrice <= 0) return 0
    return Math.floor((account.cash / currentPrice) * 100) / 100
  }, [account.cash, currentPrice])

  // Presets
  const applyBuyPreset = (fraction: number) => {
    const targetShares = Math.floor(maxAffordableShares * fraction)
    setQuantityInput(Math.max(1, targetShares).toString())
  }

  const applySellPreset = (fraction: number) => {
    const targetShares = Math.floor(ownedShares * fraction)
    setQuantityInput(Math.max(1, targetShares).toString())
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!validation.isValid) return
    onExecuteOrder(stock.symbol, orderType, shares)
    setQuantityInput('10') // reset to 10
  }

  return (
    <div className="holo flex h-full flex-col rounded-xl border border-white/10 p-4 sm:p-5 shadow-card">
      {/* Top Header */}
      <div className="flex items-center justify-between border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <h3 className="display text-base font-bold uppercase tracking-wider text-white">
            Order Execution
          </h3>
          <Badge tone="cyan">Instant Sim Fill</Badge>
        </div>

        {/* Stock Selector Dropdown */}
        <div className="flex items-center gap-1.5">
          <select
            value={stock.symbol}
            onChange={(e) => {
              const found = allStocks.find((s) => s.symbol === e.target.value)
              if (found) onSelectStock(found)
            }}
            className="rounded-lg border border-white/15 bg-night-950 px-2.5 py-1 text-xs font-bold text-white focus:border-cyan-400 focus:outline-none"
          >
            {allStocks.map((s) => (
              <option key={s.symbol} value={s.symbol}>
                {s.symbol} — {s.name}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setIsTokenizedModalOpen(true)}
            className="flex items-center gap-1 rounded-lg border border-amber-400/30 bg-amber-500/10 px-2 py-1 text-[10px] font-bold text-amber-300 hover:bg-amber-500/20 transition-colors"
            title="Inspect tokenized stock verification requirements"
          >
            <ShieldAlert className="h-3 w-3" />
            <span className="hidden sm:inline">RWA</span>
          </button>
        </div>
      </div>

      {/* Buy / Sell Tabs */}
      <div className="mt-4 grid grid-cols-2 gap-2 rounded-lg bg-night-950/80 p-1 border border-white/10">
        <button
          type="button"
          onClick={() => setOrderType('BUY')}
          className={`flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-bold uppercase tracking-wider transition-all ${
            orderType === 'BUY'
              ? 'bg-gain text-night-950 shadow-[0_0_15px_rgba(52,211,153,0.4)]'
              : 'text-ink-muted hover:text-white'
          }`}
        >
          <ArrowUpRight className="h-4 w-4" />
          <span>Buy / Long</span>
        </button>

        <button
          type="button"
          onClick={() => setOrderType('SELL')}
          className={`flex items-center justify-center gap-1.5 rounded-md py-2 text-xs font-bold uppercase tracking-wider transition-all ${
            orderType === 'SELL'
              ? 'bg-loss text-white shadow-[0_0_15px_rgba(251,113,133,0.4)]'
              : 'text-ink-muted hover:text-white'
          }`}
        >
          <ArrowDownRight className="h-4 w-4" />
          <span>Sell / Close</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 flex flex-1 flex-col justify-between space-y-4">
        <div className="space-y-4">
          {/* Quantity Input */}
          <div>
            <div className="flex items-center justify-between text-[11px] mono text-ink-muted">
              <span>Order Quantity (Shares)</span>
              <span>
                {orderType === 'BUY'
                  ? `Max Affordable: ${maxAffordableShares.toLocaleString()} shs`
                  : `Owned: ${ownedShares.toLocaleString()} shs`}
              </span>
            </div>

            <div className="relative mt-1.5">
              <input
                type="number"
                min="1"
                step="1"
                value={quantityInput}
                onChange={(e) => setQuantityInput(e.target.value)}
                placeholder="Number of shares"
                className="w-full rounded-lg border border-white/15 bg-void px-3 py-2 text-sm font-bold text-white focus:border-cyan-400 focus:outline-none focus:ring-1 focus:ring-cyan-400"
              />
              <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-ink-muted">
                Shares
              </span>
            </div>
          </div>

          {/* Quick Preset Buttons */}
          <div className="grid grid-cols-4 gap-1.5 text-[11px] mono">
            {orderType === 'BUY' ? (
              <>
                <button
                  type="button"
                  onClick={() => applyBuyPreset(0.25)}
                  className="rounded border border-white/10 bg-night-950 py-1 font-semibold text-ink-2 hover:bg-white/10 hover:text-white"
                >
                  25%
                </button>
                <button
                  type="button"
                  onClick={() => applyBuyPreset(0.5)}
                  className="rounded border border-white/10 bg-night-950 py-1 font-semibold text-ink-2 hover:bg-white/10 hover:text-white"
                >
                  50%
                </button>
                <button
                  type="button"
                  onClick={() => applyBuyPreset(0.75)}
                  className="rounded border border-white/10 bg-night-950 py-1 font-semibold text-ink-2 hover:bg-white/10 hover:text-white"
                >
                  75%
                </button>
                <button
                  type="button"
                  onClick={() => applyBuyPreset(1.0)}
                  className="rounded border border-white/10 bg-cyan-400/10 py-1 font-bold text-cyan-200 hover:bg-cyan-400/20"
                >
                  MAX
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => applySellPreset(0.25)}
                  disabled={ownedShares <= 0}
                  className="rounded border border-white/10 bg-night-950 py-1 font-semibold text-ink-2 hover:bg-white/10 hover:text-white disabled:opacity-40"
                >
                  25%
                </button>
                <button
                  type="button"
                  onClick={() => applySellPreset(0.5)}
                  disabled={ownedShares <= 0}
                  className="rounded border border-white/10 bg-night-950 py-1 font-semibold text-ink-2 hover:bg-white/10 hover:text-white disabled:opacity-40"
                >
                  50%
                </button>
                <button
                  type="button"
                  onClick={() => applySellPreset(0.75)}
                  disabled={ownedShares <= 0}
                  className="rounded border border-white/10 bg-night-950 py-1 font-semibold text-ink-2 hover:bg-white/10 hover:text-white disabled:opacity-40"
                >
                  75%
                </button>
                <button
                  type="button"
                  onClick={() => applySellPreset(1.0)}
                  disabled={ownedShares <= 0}
                  className="rounded border border-white/10 bg-loss/10 py-1 font-bold text-loss hover:bg-loss/20 disabled:opacity-40"
                >
                  100%
                </button>
              </>
            )}
          </div>

          {/* Order Calculations Summary Box */}
          <div className="rounded-xl border border-white/10 bg-night-950/70 p-3.5 space-y-2 text-xs">
            <div className="flex items-center justify-between text-ink-muted">
              <span>Execution Price:</span>
              <strong className="text-white mono">${currentPrice.toFixed(2)}</strong>
            </div>

            <div className="flex items-center justify-between text-ink-muted">
              <span>Estimated Value:</span>
              <strong className="text-white mono text-sm">
                ${validation.orderValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </strong>
            </div>

            {orderType === 'BUY' ? (
              <div className="flex items-center justify-between text-ink-muted border-t border-white/5 pt-2">
                <span>Available Cash:</span>
                <strong className="text-gain mono">
                  ${account.cash.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </strong>
              </div>
            ) : (
              <div className="flex items-center justify-between text-ink-muted border-t border-white/5 pt-2">
                <span>Est. Realized P/L:</span>
                {ownedShares > 0 ? (
                  <strong
                    className={`mono font-bold ${
                      currentPrice >= avgEntryPrice ? 'text-gain' : 'text-loss'
                    }`}
                  >
                    {currentPrice >= avgEntryPrice ? '+' : ''}$
                    {(shares * (currentPrice - avgEntryPrice)).toFixed(2)}
                  </strong>
                ) : (
                  <span className="mono text-ink-muted">—</span>
                )}
              </div>
            )}
          </div>

          {/* Real-time Validation Error Banner */}
          {!validation.isValid && validation.error && (
            <div className="flex items-center gap-2 rounded-lg border border-loss/40 bg-loss/10 p-2.5 text-xs text-loss">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{validation.error}</span>
            </div>
          )}
        </div>

        {/* Action Button */}
        <div className="pt-2">
          <Button
            type="submit"
            size="lg"
            disabled={!validation.isValid}
            className={`w-full font-bold tracking-wider ${
              orderType === 'BUY'
                ? 'bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-300 text-night-950 hover:brightness-110'
                : 'bg-gradient-to-r from-rose-500 via-pink-500 to-red-400 text-white hover:brightness-110'
            }`}
          >
            {orderType === 'BUY' ? (
              <>
                <ArrowUpRight className="h-4 w-4" />
                <span>Execute Buy Order</span>
              </>
            ) : (
              <>
                <ArrowDownRight className="h-4 w-4" />
                <span>Execute Sell Order</span>
              </>
            )}
          </Button>
        </div>
      </form>

      {/* Strictly Gated Tokenized Asset Gate Modal */}
      <TokenizedAssetModal
        isOpen={isTokenizedModalOpen}
        onClose={() => setIsTokenizedModalOpen(false)}
        symbol={stock.symbol}
        companyName={stock.name}
      />
    </div>
  )
}
