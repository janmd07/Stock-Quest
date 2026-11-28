import { DrawOnView } from '@/components/ui/Reveal'

// Illustrative series only.
const CANDLES = [
  [60, 44, 52, 38], [52, 40, 46, 34], [46, 56, 58, 40], [56, 62, 66, 50], [62, 54, 64, 48], [54, 66, 70, 52],
  [66, 72, 76, 60], [72, 64, 74, 58], [64, 78, 82, 62], [78, 74, 84, 68], [74, 86, 90, 72], [86, 92, 98, 80],
]
const A = 'M20 250 C70 240 90 200 140 205 S210 150 250 150 S330 100 380 70 S410 60 420 52'
const B = 'M20 262 C70 250 95 236 140 224 S215 218 255 180 S320 170 370 136 S405 120 420 118'

export function ArenaVisual() {
  const cw = 400 / CANDLES.length
  return (
    <DrawOnView className="h-full w-full">
      <svg viewBox="0 0 440 340" className="h-full w-full" role="img" aria-label="Illustration of two players competing on a market chart, sample data">
        <defs>
          <linearGradient id="av-a" x1="0" x2="1">
            <stop offset="0" stopColor="#2f6bff" />
            <stop offset="1" stopColor="#a5f3fc" />
          </linearGradient>
          <linearGradient id="av-b" x1="0" x2="1">
            <stop offset="0" stopColor="#6d28d9" />
            <stop offset="1" stopColor="#c4b5fd" />
          </linearGradient>
        </defs>
        {[70, 130, 190, 250, 310].map((y) => (
          <line key={y} x1="20" x2="420" y1={y} y2={y} stroke="rgba(165,243,252,0.09)" strokeDasharray="2 6" />
        ))}

        {/* candles */}
        {CANDLES.map(([o, c, hi, lo], i) => {
          const x = 24 + i * cw + cw / 2
          const up = c >= o
          const y = (v: number) => 300 - v * 2.3
          return (
            <g key={i} opacity="0.5" className="transition-opacity duration-500 group-hover/visual:opacity-90">
              <line x1={x} x2={x} y1={y(hi)} y2={y(lo)} stroke={up ? '#34d399' : '#fb7185'} />
              <rect x={x - 5} y={y(Math.max(o, c))} width="10" height={Math.max(Math.abs(y(o) - y(c)), 2)} fill={up ? '#34d399' : '#fb7185'} />
            </g>
          )
        })}

        <path className="draw" d={B} pathLength={1} fill="none" stroke="url(#av-b)" strokeWidth="3" strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 7px rgba(167,139,250,0.9))' }} />
        <path className="draw" d={A} pathLength={1} fill="none" stroke="url(#av-a)" strokeWidth="3.5" strokeLinecap="round" style={{ filter: 'drop-shadow(0 0 8px rgba(56,189,248,0.95))' }} />
        <circle cx="420" cy="52" r="5" fill="#a5f3fc" className="animate-pulse-dot" />
        <circle cx="420" cy="118" r="5" fill="#c4b5fd" className="animate-pulse-dot" />

        {/* match header */}
        <g fontFamily="JetBrains Mono, monospace" fontSize="10" letterSpacing="1">
          <rect x="20" y="14" width="138" height="26" fill="rgba(47,107,255,0.14)" stroke="rgba(165,243,252,0.4)" />
          <text x="30" y="31" fill="#a5f3fc">SAMPLE PLAYER A</text>
          <rect x="282" y="14" width="138" height="26" fill="rgba(139,92,246,0.16)" stroke="rgba(196,181,253,0.45)" />
          <text x="292" y="31" fill="#c4b5fd">SAMPLE PLAYER B</text>
        </g>
        <g transform="translate(220 27)">
          <circle r="17" fill="#050813" stroke="rgba(255,255,255,0.35)" />
          <text textAnchor="middle" y="5" fill="#fff" fontSize="13" fontWeight="700" fontFamily="Space Grotesk, sans-serif">VS</text>
        </g>
      </svg>
    </DrawOnView>
  )
}
