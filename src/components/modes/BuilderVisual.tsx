import { SAMPLE_HOLDINGS } from '@/data/landing'

const COLORS = ['#38bdf8', '#8b5cf6', '#2f6bff', '#a5f3fc', '#6475a0']
const TW = 34
const TH = 17

function shade(hex: string, amt: number) {
  const n = parseInt(hex.slice(1), 16)
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * amt)))
  return `rgb(${c((n >> 16) & 255)},${c((n >> 8) & 255)},${c(n & 255)})`
}

const COLUMNS = SAMPLE_HOLDINGS.map((h, i) => ({
  ...h,
  color: COLORS[i],
  cx: 76 + i * 62,
  base: 250 + (i % 2 ? 26 : 0) - (i === 0 ? 8 : 0),
  height: 40 + h.weight * 4.1,
}))
// draw back (smaller base) to front
const ORDER = [...COLUMNS].sort((a, b) => a.base - b.base)

export function BuilderVisual() {
  return (
    <svg viewBox="0 0 440 340" className="h-full w-full" role="img" aria-label="Illustration of glowing sector columns forming a portfolio, sample data">
      <defs>
        <radialGradient id="bv-floor" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#2f6bff" stopOpacity="0.45" />
          <stop offset="1" stopColor="#2f6bff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="220" cy="285" rx="215" ry="62" fill="url(#bv-floor)" />
      {/* floor lattice */}
      {Array.from({ length: 9 }, (_, i) => (
        <g key={i} stroke="rgba(165,243,252,0.14)" strokeWidth="1">
          <line x1={20 + i * 50} y1="262" x2={50 + i * 50} y2="326" />
          <line x1={20} y1={262 + i * 8} x2={420} y2={262 + i * 8} opacity={0.6} />
        </g>
      ))}

      {ORDER.map((c, k) => {
        const top = c.base - c.height
        return (
          <g
            key={c.symbol}
            className="transition-transform duration-500 ease-out group-hover/visual:-translate-y-3"
            style={{ transitionDelay: `${k * 70}ms` }}
          >
            {/* left face */}
            <polygon points={`${c.cx - TW},${top + TH} ${c.cx},${top + 2 * TH} ${c.cx},${c.base + 2 * TH} ${c.cx - TW},${c.base + TH}`} fill={shade(c.color, 0.42)} />
            {/* right face */}
            <polygon points={`${c.cx + TW},${top + TH} ${c.cx},${top + 2 * TH} ${c.cx},${c.base + 2 * TH} ${c.cx + TW},${c.base + TH}`} fill={shade(c.color, 0.24)} />
            {/* glow top */}
            <polygon
              points={`${c.cx},${top} ${c.cx + TW},${top + TH} ${c.cx},${top + 2 * TH} ${c.cx - TW},${top + TH}`}
              fill={c.color}
              style={{ filter: `drop-shadow(0 0 10px ${c.color})` }}
            />
            <polyline
              points={`${c.cx - TW},${top + TH} ${c.cx},${top + 2 * TH} ${c.cx + TW},${top + TH}`}
              fill="none"
              stroke="#fff"
              strokeOpacity="0.55"
              strokeWidth="1"
            />
            {/* weight label */}
            <text x={c.cx} y={top - 12} textAnchor="middle" fill="#e6f1ff" fontSize="13" fontFamily="JetBrains Mono, monospace">
              {c.weight}%
            </text>
            <line x1={c.cx} x2={c.cx} y1={top - 8} y2={top} stroke={c.color} strokeOpacity="0.7" />
          </g>
        )
      })}

      {COLUMNS.map((c) => (
        <text key={c.symbol} x={c.cx} y={c.base + 2 * TH + 18} textAnchor="middle" fill="#8493b4" fontSize="10" letterSpacing="1.5" fontFamily="JetBrains Mono, monospace">
          {c.symbol}
        </text>
      ))}
    </svg>
  )
}
