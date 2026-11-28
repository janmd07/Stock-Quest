import { useState } from 'react'
import { PERFORMANCE_SERIES_7D, PERFORMANCE_SERIES_30D } from '@/data/dashboard'

export function PerformanceMiniChart() {
  const [timeframe, setTimeframe] = useState<'7D' | '30D'>('30D')
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)

  const data = timeframe === '7D' ? PERFORMANCE_SERIES_7D : PERFORMANCE_SERIES_30D

  const values = data.map((d) => d.value)
  const minVal = Math.min(...values) * 0.98
  const maxVal = Math.max(...values) * 1.02
  const range = maxVal - minVal || 1

  const width = 500
  const height = 140
  const paddingX = 24
  const paddingY = 16

  const points = data.map((d, i) => {
    const x = paddingX + (i / (data.length - 1)) * (width - paddingX * 2)
    const y = height - paddingY - ((d.value - minVal) / range) * (height - paddingY * 2)
    return { x, y, ...d }
  })

  const pathD = points.reduce((acc, p, i) => {
    if (i === 0) return `M ${p.x} ${p.y}`
    const prev = points[i - 1]
    const cx = (prev.x + p.x) / 2
    return `${acc} C ${cx} ${prev.y}, ${cx} ${p.y}, ${p.x} ${p.y}`
  }, '')

  const areaD = `${pathD} L ${points[points.length - 1].x} ${height} L ${points[0].x} ${height} Z`

  const activePoint = hoveredIdx !== null ? points[hoveredIdx] : points[points.length - 1]

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="mono text-[10px] uppercase tracking-[0.2em] text-cyan-200">
            Simulated Growth Curve
          </span>
          <span className="mono text-[10px] text-ink-muted">
            {activePoint ? `${activePoint.day}: $${activePoint.value.toLocaleString()}` : ''}
          </span>
        </div>
        <div className="flex rounded border border-white/10 bg-night-950/80 p-0.5 text-[10px]">
          <button
            type="button"
            onClick={() => setTimeframe('7D')}
            className={`px-2 py-0.5 font-medium rounded transition-colors ${
              timeframe === '7D'
                ? 'bg-cyan-400/20 text-cyan-200 shadow-sm'
                : 'text-ink-muted hover:text-white'
            }`}
          >
            7D
          </button>
          <button
            type="button"
            onClick={() => setTimeframe('30D')}
            className={`px-2 py-0.5 font-medium rounded transition-colors ${
              timeframe === '30D'
                ? 'bg-cyan-400/20 text-cyan-200 shadow-sm'
                : 'text-ink-muted hover:text-white'
            }`}
          >
            30D
          </button>
        </div>
      </div>

      <div className="relative w-full overflow-hidden rounded-md bg-void/50 border border-white/5 p-2">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-28 w-full sm:h-32"
          preserveAspectRatio="none"
          role="img"
          aria-label="Simulated portfolio performance chart"
        >
          <defs>
            <linearGradient id="dash-chart-grad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.4" />
              <stop offset="60%" stopColor="#2f6bff" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="dash-line-grad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#8b5cf6" />
              <stop offset="50%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#a5f3fc" />
            </linearGradient>
          </defs>

          {/* grid lines */}
          <line x1={paddingX} y1={paddingY} x2={width - paddingX} y2={paddingY} stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />
          <line x1={paddingX} y1={height / 2} x2={width - paddingX} y2={height / 2} stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />
          <line x1={paddingX} y1={height - paddingY} x2={width - paddingX} y2={height - paddingY} stroke="rgba(255,255,255,0.05)" strokeDasharray="3 3" />

          {/* fill area */}
          <path d={areaD} fill="url(#dash-chart-grad)" />

          {/* stroke path */}
          <path
            d={pathD}
            fill="none"
            stroke="url(#dash-line-grad)"
            strokeWidth="2.5"
            strokeLinecap="round"
          />

          {/* points and hover interactions */}
          {points.map((p, i) => (
            <g key={p.day}>
              <circle
                cx={p.x}
                cy={p.y}
                r={hoveredIdx === i ? 5 : 3}
                fill={hoveredIdx === i ? '#a5f3fc' : '#38bdf8'}
                stroke="#02040b"
                strokeWidth="1.5"
                className="transition-all cursor-pointer"
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
              />
            </g>
          ))}
        </svg>

        <div className="flex justify-between px-2 text-[9px] mono text-ink-muted">
          <span>{data[0]?.day}</span>
          <span>Simulation Horizon</span>
          <span>{data[data.length - 1]?.day}</span>
        </div>
      </div>
    </div>
  )
}
