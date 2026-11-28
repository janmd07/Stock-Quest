import { useMemo, useState } from 'react'
import { Info, PieChart, Wallet } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import type { PortfolioAnalyticsResult } from '@/lib/portfolioMath'

interface PortfolioAnalyticsProps {
  analytics: PortfolioAnalyticsResult
}

export function PortfolioAnalytics({ analytics }: PortfolioAnalyticsProps) {
  const [activeSector, setActiveSector] = useState<string | null>(null)

  // Calculate SVG donut segments
  const donutSegments = useMemo(() => {
    let cumulativeAngle = -90 // start from top
    const cashPct = analytics.remainingCashPercentage

    const segments: Array<{
      label: string
      color: string
      startAngle: number
      endAngle: number
      percentage: number
    }> = []

    // Sector slices
    analytics.sectorExposures.forEach((sec) => {
      const sliceAngle = (sec.percentage / 100) * 360
      segments.push({
        label: sec.sector,
        color: sec.color,
        startAngle: cumulativeAngle,
        endAngle: cumulativeAngle + sliceAngle,
        percentage: sec.percentage,
      })
      cumulativeAngle += sliceAngle
    })

    // Cash slice
    if (cashPct > 0) {
      const cashAngle = (cashPct / 100) * 360
      segments.push({
        label: 'Cash Reserve',
        color: '#64748b', // slate-500
        startAngle: cumulativeAngle,
        endAngle: cumulativeAngle + cashAngle,
        percentage: cashPct,
      })
    }

    return segments
  }, [analytics.sectorExposures, analytics.remainingCashPercentage])

  // Helper to build SVG arc path
  const createArc = (startAngle: number, endAngle: number, radius: number, innerRadius: number) => {
    const toRad = (deg: number) => (deg * Math.PI) / 180
    const x1 = 50 + radius * Math.cos(toRad(startAngle))
    const y1 = 50 + radius * Math.sin(toRad(startAngle))
    const x2 = 50 + radius * Math.cos(toRad(endAngle))
    const y2 = 50 + radius * Math.sin(toRad(endAngle))
    const x3 = 50 + innerRadius * Math.cos(toRad(endAngle))
    const y3 = 50 + innerRadius * Math.sin(toRad(endAngle))
    const x4 = 50 + innerRadius * Math.cos(toRad(startAngle))
    const y4 = 50 + innerRadius * Math.sin(toRad(startAngle))

    const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1'

    return `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2} L ${x3} ${y3} A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${x4} ${y4} Z`
  }

  const RISK_BADGES: Record<PortfolioAnalyticsResult['riskCategory'], { tone: 'cyan' | 'blue' | 'amber' | 'violet' }> = {
    Low: { tone: 'cyan' },
    Moderate: { tone: 'blue' },
    High: { tone: 'amber' },
    'Very High': { tone: 'violet' },
  }

  const DIVERSIFICATION_TONES: Record<PortfolioAnalyticsResult['diversificationRating'], 'cyan' | 'blue' | 'amber' | 'violet'> = {
    Poor: 'amber',
    Fair: 'blue',
    Good: 'cyan',
    Excellent: 'violet',
  }

  return (
    <div className="space-y-4">
      {/* 1. Sector Exposure & Donut Section */}
      <div className="holo rounded-xl border border-white/10 p-4 sm:p-5 shadow-card">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <PieChart className="h-4 w-4 text-cyan-300" />
            <h3 className="display text-sm font-bold uppercase tracking-wider text-white">
              Sector Exposure
            </h3>
          </div>
          <span className="mono text-[10px] text-ink-muted">
            {analytics.sectorExposures.length} Sector{analytics.sectorExposures.length === 1 ? '' : 's'} Active
          </span>
        </div>

        <div className="mt-4 flex flex-col items-center gap-6 sm:flex-row">
          {/* Donut Chart Visual */}
          <div className="relative h-40 w-40 shrink-0">
            <svg viewBox="0 0 100 100" className="h-full w-full">
              {donutSegments.map((seg) => {
                const isHovered = activeSector === seg.label
                return (
                  <path
                    key={seg.label}
                    d={createArc(seg.startAngle, seg.endAngle, isHovered ? 49 : 46, 32)}
                    fill={seg.color}
                    className="transition-all duration-200 cursor-pointer opacity-90 hover:opacity-100"
                    onMouseEnter={() => setActiveSector(seg.label)}
                    onMouseLeave={() => setActiveSector(null)}
                  />
                )
              })}
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="display text-xs font-bold text-white">
                {activeSector || 'Allocation'}
              </span>
              <span className="mono text-[9px] text-cyan-300">
                {analytics.investedPercentage.toFixed(0)}% Invested
              </span>
            </div>
          </div>

          {/* Sector Breakdown List */}
          <div className="min-w-0 flex-1 space-y-2 w-full">
            {analytics.sectorExposures.length === 0 ? (
              <p className="text-xs text-ink-muted text-center py-4">No sector allocations yet.</p>
            ) : (
              analytics.sectorExposures.map((sec) => (
                <div
                  key={sec.sector}
                  onMouseEnter={() => setActiveSector(sec.sector)}
                  onMouseLeave={() => setActiveSector(null)}
                  className={`flex items-center justify-between rounded-md p-1.5 text-xs transition-colors cursor-pointer ${
                    activeSector === sec.sector ? 'bg-white/[0.08]' : 'hover:bg-white/[0.04]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: sec.color, boxShadow: `0 0 6px ${sec.color}` }}
                    />
                    <span className="font-semibold text-white">{sec.sector}</span>
                    <span className="mono text-[10px] text-ink-muted">({sec.stockCount} stock{sec.stockCount === 1 ? '' : 's'})</span>
                  </div>
                  <div className="text-right mono">
                    <span className="font-bold text-white">{sec.percentage.toFixed(1)}%</span>
                    <span className="text-[10px] text-ink-muted ml-2">
                      ${sec.dollarValue.toLocaleString()}
                    </span>
                  </div>
                </div>
              ))
            )}

            {/* Cash reserve row */}
            {analytics.remainingCashPercentage > 0 && (
              <div className="flex items-center justify-between rounded-md p-1.5 text-xs text-ink-muted border-t border-white/5 pt-2">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-500 shrink-0" />
                  <span>Unallocated Cash</span>
                </div>
                <div className="text-right mono">
                  <span>{analytics.remainingCashPercentage.toFixed(1)}%</span>
                  <span className="text-[10px] text-ink-muted ml-2">
                    ${analytics.remainingCashDollars.toLocaleString()}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. Diversification & Risk Score Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Diversification Score */}
        <div className="holo rounded-xl border border-white/10 p-4 shadow-card">
          <div className="flex items-center justify-between">
            <span className="mono text-[10px] uppercase tracking-wider text-ink-muted">
              Diversification Score
            </span>
            <Badge tone={DIVERSIFICATION_TONES[analytics.diversificationRating]}>
              {analytics.diversificationRating}
            </Badge>
          </div>

          <div className="mt-3 flex items-baseline gap-2">
            <span className="display num text-3xl font-bold text-white">
              {analytics.diversificationScore}
            </span>
            <span className="mono text-xs text-ink-muted">/ 100</span>
          </div>

          {/* Meter bar */}
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-night-900 border border-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand-soft to-cyan-300"
              style={{ width: `${analytics.diversificationScore}%` }}
            />
          </div>

          <p className="mt-3 text-[11px] text-ink-2 leading-relaxed">
            {analytics.diversificationExplanation}
          </p>
        </div>

        {/* Risk Score */}
        <div className="holo rounded-xl border border-white/10 p-4 shadow-card">
          <div className="flex items-center justify-between">
            <span className="mono text-[10px] uppercase tracking-wider text-ink-muted">
              Simulated Risk Score
            </span>
            <Badge tone={RISK_BADGES[analytics.riskCategory].tone}>
              {analytics.riskCategory} Risk
            </Badge>
          </div>

          <div className="mt-3 flex items-baseline gap-2">
            <span className="display num text-3xl font-bold text-white">
              {analytics.riskScore}
            </span>
            <span className="mono text-xs text-ink-muted">/ 100</span>
          </div>

          {/* Meter bar */}
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-night-900 border border-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-amber-400 to-loss"
              style={{ width: `${analytics.riskScore}%` }}
            />
          </div>

          <p className="mt-3 text-[11px] text-ink-2 leading-relaxed">
            {analytics.riskExplanation}
          </p>
        </div>
      </div>

      {/* 3. Cash Reserve & Disclaimers */}
      <div className="rounded-xl border border-white/10 bg-void/60 p-3.5">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 text-ink-muted mono">
            <Wallet className="h-3.5 w-3.5 text-gain" />
            <span>Virtual Cash Reserve:</span>
            <strong className="text-white">
              ${analytics.remainingCashDollars.toLocaleString()} ({analytics.remainingCashPercentage.toFixed(1)}%)
            </strong>
          </div>
          <span className="mono text-[10px] text-cyan-300">
            {analytics.investedPercentage.toFixed(1)}% Active Capital
          </span>
        </div>

        <div className="mt-2.5 flex items-start gap-2 border-t border-white/5 pt-2 text-[10px] text-ink-muted leading-relaxed">
          <Info className="h-3.5 w-3.5 shrink-0 mt-0.5 text-cyan-300" />
          <span>
            Simulated educational metrics only. Scores are illustrative game heuristics based on asset weights and sector spread. Not financial advice.
          </span>
        </div>
      </div>
    </div>
  )
}
