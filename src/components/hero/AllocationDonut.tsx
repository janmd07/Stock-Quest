import { SAMPLE_HOLDINGS } from '@/data/landing'

export const SEGMENT_COLORS = ['#38bdf8', '#8b5cf6', '#2f6bff', '#a5f3fc', '#475578']

const R = 52
const C = 2 * Math.PI * R
const GAP = 4

const SEGMENTS = SAMPLE_HOLDINGS.map((h, i) => {
  const start = SAMPLE_HOLDINGS.slice(0, i).reduce((sum, p) => sum + (p.weight / 100) * C, 0)
  const len = (h.weight / 100) * C
  return { symbol: h.symbol, start, dash: Math.max(len - GAP, 1), color: SEGMENT_COLORS[i] }
})

export function AllocationDonut() {
  return (
    <svg
      viewBox="0 0 140 140"
      className="h-full w-full -rotate-90"
      role="img"
      aria-label="Sample allocation chart across five sectors"
    >
      <circle cx="70" cy="70" r={R} fill="none" stroke="rgba(165,243,252,0.08)" strokeWidth="10" />
      <circle cx="70" cy="70" r="62" fill="none" stroke="rgba(165,243,252,0.18)" strokeWidth="0.6" strokeDasharray="1 4" />
      {SEGMENTS.map((s) => (
        <circle
          key={s.symbol}
          cx="70"
          cy="70"
          r={R}
          fill="none"
          stroke={s.color}
          strokeWidth="10"
          strokeDasharray={`${s.dash} ${C - s.dash}`}
          strokeDashoffset={-s.start}
          style={{ filter: `drop-shadow(0 0 4px ${s.color})` }}
        />
      ))}
    </svg>
  )
}
