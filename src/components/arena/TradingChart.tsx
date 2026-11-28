import { useCallback, useMemo, useState } from 'react'
import { BarChart3, LineChart } from 'lucide-react'
import type { StockItem } from '@/data/stocks'
import type { Candlestick } from '@/lib/arena/types'

interface TradingChartProps {
  stock: StockItem
  candles: Candlestick[]
  currentPrice: number
  priceChange: number
  isPaused: boolean
}

export function TradingChart({
  stock,
  candles,
  currentPrice,
  priceChange,
  isPaused,
}: TradingChartProps) {
  const [chartMode, setChartMode] = useState<'candles' | 'line'>('candles')
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)

  const width = 760
  const height = 300
  const paddingX = 40
  const paddingTop = 20
  const paddingBottom = 40

  const chartData = useMemo(() => {
    if (!candles || candles.length === 0) return []
    return candles.slice(-30) // last 30 candles
  }, [candles])

  const { minPrice, maxPrice, priceRange } = useMemo(() => {
    if (chartData.length === 0) {
      return { minPrice: currentPrice * 0.95, maxPrice: currentPrice * 1.05, priceRange: currentPrice * 0.1 }
    }
    const lows = chartData.map((c) => c.low)
    const highs = chartData.map((c) => c.high)
    const min = Math.min(...lows) * 0.995
    const max = Math.max(...highs) * 1.005
    return { minPrice: min, maxPrice: max, priceRange: max - min || 1 }
  }, [chartData, currentPrice])

  const getY = useCallback(
    (val: number) => {
      return height - paddingBottom - ((val - minPrice) / priceRange) * (height - paddingTop - paddingBottom)
    },
    [height, paddingBottom, minPrice, priceRange, paddingTop]
  )

  const candleWidth = useMemo(() => {
    const availableWidth = width - paddingX * 2
    return Math.max(8, Math.min(18, availableWidth / (chartData.length || 1) - 6))
  }, [chartData.length])

  // Line path calculations
  const linePoints = useMemo(() => {
    const count = chartData.length
    if (count === 0) return []
    const step = (width - paddingX * 2) / (count - 1 || 1)
    return chartData.map((c, i) => ({
      x: paddingX + i * step,
      y: getY(c.close),
      candle: c,
    }))
  }, [chartData, width, paddingX, getY])

  const linePath = useMemo(() => {
    if (linePoints.length === 0) return ''
    return linePoints.reduce((acc, p, i) => {
      if (i === 0) return `M ${p.x} ${p.y}`
      const prev = linePoints[i - 1]
      const cx = (prev.x + p.x) / 2
      return `${acc} C ${cx} ${prev.y}, ${cx} ${p.y}, ${p.x} ${p.y}`
    }, '')
  }, [linePoints])

  const areaPath = useMemo(() => {
    if (linePoints.length === 0 || !linePath) return ''
    return `${linePath} L ${linePoints[linePoints.length - 1].x} ${height - paddingBottom} L ${linePoints[0].x} ${height - paddingBottom} Z`
  }, [linePoints, linePath])

  const activeCandle =
    hoveredIdx !== null && chartData[hoveredIdx]
      ? chartData[hoveredIdx]
      : chartData[chartData.length - 1]

  const isUp = priceChange >= 0

  return (
    <div className="holo relative overflow-hidden rounded-xl border border-white/10 p-4 sm:p-5 shadow-card">
      {/* Chart Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="display text-xl font-bold uppercase tracking-wider text-white">
              {stock.symbol}
            </span>
            <span className="text-xs text-ink-2 font-medium hidden sm:inline">
              {stock.name}
            </span>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="display num text-2xl font-bold text-white">
              ${currentPrice.toFixed(2)}
            </span>
            <span
              className={`mono num text-xs font-semibold ${
                isUp ? 'text-gain' : 'text-loss'
              }`}
            >
              {isUp ? '+' : ''}
              {priceChange.toFixed(2)}%
            </span>
          </div>
        </div>

        {/* Mode Toggle & Status */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-night-950 p-1 text-xs">
            <button
              type="button"
              onClick={() => setChartMode('candles')}
              className={`flex items-center gap-1 rounded px-2 py-1 font-semibold transition-colors ${
                chartMode === 'candles'
                  ? 'bg-cyan-400/20 text-cyan-200 border border-cyan-400/40'
                  : 'text-ink-muted hover:text-white'
              }`}
              title="Candlestick Chart"
            >
              <BarChart3 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Candles</span>
            </button>
            <button
              type="button"
              onClick={() => setChartMode('line')}
              className={`flex items-center gap-1 rounded px-2 py-1 font-semibold transition-colors ${
                chartMode === 'line'
                  ? 'bg-cyan-400/20 text-cyan-200 border border-cyan-400/40'
                  : 'text-ink-muted hover:text-white'
              }`}
              title="Area Line Chart"
            >
              <LineChart className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Line</span>
            </button>
          </div>

          {/* Pause Status Indicator */}
          <span
            className={`mono flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
              isPaused
                ? 'border border-amber-400/30 bg-amber-400/10 text-amber-300'
                : 'border border-cyan-400/30 bg-cyan-400/10 text-cyan-200'
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isPaused ? 'bg-amber-400' : 'bg-cyan-400 animate-pulse-dot'
              }`}
            />
            {isPaused ? 'Paused' : 'Live Ticking'}
          </span>
        </div>
      </div>

      {/* OHLCV Live Inspector Bar */}
      {activeCandle && (
        <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] mono text-ink-muted">
          <span>Time: <strong className="text-white">{activeCandle.time}</strong></span>
          <span>Open: <strong className="text-white">${activeCandle.open.toFixed(2)}</strong></span>
          <span>High: <strong className="text-gain">${activeCandle.high.toFixed(2)}</strong></span>
          <span>Low: <strong className="text-loss">${activeCandle.low.toFixed(2)}</strong></span>
          <span>Close: <strong className="text-white">${activeCandle.close.toFixed(2)}</strong></span>
          <span>Vol: <strong className="text-cyan-300">{activeCandle.volume.toLocaleString()}</strong></span>
        </div>
      )}

      {/* SVG Chart Surface */}
      <div className="relative mt-2 w-full overflow-hidden rounded-lg bg-void/60 border border-white/5">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-60 sm:h-72 w-full"
          preserveAspectRatio="none"
          role="img"
          aria-label={`Simulated price chart for ${stock.symbol}`}
        >
          <defs>
            <linearGradient id="chart-area-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.35" />
              <stop offset="60%" stopColor="#2f6bff" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="chart-stroke-grad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#60a5fa" />
              <stop offset="50%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#a5f3fc" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          <line x1={paddingX} y1={paddingTop} x2={width - paddingX} y2={paddingTop} stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
          <line x1={paddingX} y1={height / 2} x2={width - paddingX} y2={height / 2} stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
          <line x1={paddingX} y1={height - paddingBottom} x2={width - paddingX} y2={height - paddingBottom} stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />

          {/* Price axis labels */}
          <text x={paddingX - 8} y={paddingTop + 4} textAnchor="end" className="text-[9px] mono fill-ink-muted">
            ${maxPrice.toFixed(1)}
          </text>
          <text x={paddingX - 8} y={height / 2 + 3} textAnchor="end" className="text-[9px] mono fill-ink-muted">
            ${((maxPrice + minPrice) / 2).toFixed(1)}
          </text>
          <text x={paddingX - 8} y={height - paddingBottom} textAnchor="end" className="text-[9px] mono fill-ink-muted">
            ${minPrice.toFixed(1)}
          </text>

          {/* Line Chart Mode */}
          {chartMode === 'line' && (
            <>
              <path d={areaPath} fill="url(#chart-area-grad)" />
              <path d={linePath} fill="none" stroke="url(#chart-stroke-grad)" strokeWidth="2.5" strokeLinecap="round" />
            </>
          )}

          {/* Candlestick Chart Mode */}
          {chartMode === 'candles' &&
            chartData.map((c, i) => {
              const step = (width - paddingX * 2) / (chartData.length - 1 || 1)
              const x = paddingX + i * step
              const isBullish = c.close >= c.open
              const candleColor = isBullish ? '#34d399' : '#fb7185'

              const yHigh = getY(c.high)
              const yLow = getY(c.low)
              const yOpen = getY(c.open)
              const yClose = getY(c.close)
              const yTop = Math.min(yOpen, yClose)
              const bodyHeight = Math.max(2, Math.abs(yClose - yOpen))

              return (
                <g
                  key={c.time + i}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIdx(i)}
                  onMouseLeave={() => setHoveredIdx(null)}
                >
                  {/* Wick */}
                  <line
                    x1={x}
                    y1={yHigh}
                    x2={x}
                    y2={yLow}
                    stroke={candleColor}
                    strokeWidth={hoveredIdx === i ? 2 : 1.2}
                    opacity={0.85}
                  />
                  {/* Body */}
                  <rect
                    x={x - candleWidth / 2}
                    y={yTop}
                    width={candleWidth}
                    height={bodyHeight}
                    rx={1.5}
                    fill={candleColor}
                    stroke={hoveredIdx === i ? '#ffffff' : candleColor}
                    strokeWidth={hoveredIdx === i ? 1.5 : 0.8}
                    className="transition-all"
                  />
                </g>
              )
            })}

          {/* Crosshair indicator */}
          {hoveredIdx !== null && (
            <line
              x1={paddingX + hoveredIdx * ((width - paddingX * 2) / (chartData.length - 1 || 1))}
              y1={paddingTop}
              x2={paddingX + hoveredIdx * ((width - paddingX * 2) / (chartData.length - 1 || 1))}
              y2={height - paddingBottom}
              stroke="rgba(56, 189, 248, 0.4)"
              strokeDasharray="2 2"
            />
          )}
        </svg>

        {/* Time Axis Labels */}
        <div className="flex justify-between px-8 pb-2 text-[9px] mono text-ink-muted">
          <span>{chartData[0]?.time}</span>
          <span className="text-cyan-300/80">Simulated Market Horizon (1m Candles)</span>
          <span>{chartData[chartData.length - 1]?.time}</span>
        </div>
      </div>
    </div>
  )
}
