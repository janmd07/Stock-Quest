const POINTS = [28, 34, 31, 40, 38, 47, 44, 55, 52, 61, 58, 70, 66, 78, 74, 90]

function buildPath(w: number, h: number) {
  const step = w / (POINTS.length - 1)
  const coords = POINTS.map((p, i) => [i * step, h - (p / 100) * h] as const)
  let d = `M ${coords[0][0]} ${coords[0][1]}`
  for (let i = 1; i < coords.length; i++) {
    const [x0, y0] = coords[i - 1]
    const [x1, y1] = coords[i]
    const cx = (x0 + x1) / 2
    d += ` C ${cx} ${y0}, ${cx} ${y1}, ${x1} ${y1}`
  }
  return { d, last: coords[coords.length - 1] }
}

const W = 320
const H = 110
const { d, last } = buildPath(W, H)

export function PerformanceChart() {
  return (
    <div className="relative h-full w-full">
    <svg
      viewBox={`0 0 ${W} ${H + 6}`}
      preserveAspectRatio="none"
      className="h-full w-full overflow-visible"
      role="img"
      aria-label="Sample portfolio performance line chart"
    >
      <defs>
        <linearGradient id="pc-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="pc-line" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#8b5cf6" />
          <stop offset="55%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#a5f3fc" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((g) => (
        <line key={g} x1="0" x2={W} y1={H * g} y2={H * g} stroke="rgba(165,243,252,0.12)" strokeDasharray="2 6" />
      ))}
      <path d={`${d} L ${W} ${H} L 0 ${H} Z`} fill="url(#pc-fill)" />
      <path
        d={d}
        pathLength={1}
        fill="none"
        stroke="url(#pc-line)"
        strokeWidth="2.5"
        strokeLinecap="round"
        className="animate-draw"
        style={{ filter: 'drop-shadow(0 0 5px rgba(56,189,248,0.8))' }}
      />
    </svg>
      <span aria-hidden="true" className="absolute right-0 h-2.5 w-2.5 translate-x-1/2 -translate-y-1/2 rounded-full bg-ice shadow-[0_0_14px_4px_rgba(165,243,252,0.7)]" style={{ top: `${(last[1] / (H + 6)) * 100}%` }} />
    </div>
  )
}
