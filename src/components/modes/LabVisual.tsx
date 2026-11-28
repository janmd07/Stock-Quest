import { DrawOnView } from '@/components/ui/Reveal'

type NodeState = 'done' | 'active' | 'locked'
const NODES: { x: number; y: number; label: string; state: NodeState }[] = [
  { x: 60, y: 250, label: 'M1', state: 'done' },
  { x: 140, y: 190, label: 'M2', state: 'done' },
  { x: 230, y: 226, label: 'M3', state: 'active' },
  { x: 290, y: 140, label: 'M4', state: 'locked' },
  { x: 372, y: 190, label: 'M5', state: 'locked' },
  { x: 380, y: 82, label: 'M6', state: 'locked' },
]
const LINKS: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5]]

function hexPoints(x: number, y: number, r: number) {
  return Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 6
    return `${(x + r * Math.cos(a)).toFixed(1)},${(y + r * Math.sin(a)).toFixed(1)}`
  }).join(' ')
}

export function LabVisual() {
  return (
    <DrawOnView className="h-full w-full">
      <svg viewBox="0 0 440 340" className="h-full w-full" role="img" aria-label="Illustration of a mission map with linked challenge nodes, sample data">
        <defs>
          <radialGradient id="lv-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#22d3ee" stopOpacity="0.35" />
            <stop offset="1" stopColor="#22d3ee" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* radar rings */}
        <g transform="translate(220 170)" fill="none" stroke="rgba(165,243,252,0.14)">
          {[60, 110, 160, 210].map((r) => (
            <circle key={r} r={r} strokeDasharray={r % 20 === 0 ? '2 6' : undefined} />
          ))}
          <line x1="-220" x2="220" y1="0" y2="0" />
          <line y1="-170" y2="170" />
          <g className="animate-spin-slow">
            <path d="M0 0 L190 -60 A200 200 0 0 1 190 60 Z" fill="url(#lv-glow)" stroke="none" />
          </g>
        </g>

        {LINKS.map(([a, b]) => {
          const n1 = NODES[a]
          const n2 = NODES[b]
          const lit = n1.state === 'done' && n2.state !== 'locked'
          return (
            <path
              key={`${a}-${b}`}
              className="draw"
              pathLength={1}
              d={`M${n1.x} ${n1.y} L${n2.x} ${n2.y}`}
              stroke={lit ? '#38bdf8' : 'rgba(165,243,252,0.3)'}
              strokeWidth="2"
              strokeDasharray={lit ? undefined : '3 5'}
              fill="none"
              style={lit ? { filter: 'drop-shadow(0 0 5px rgba(56,189,248,0.9))' } : undefined}
            />
          )
        })}

        {NODES.map((n) => {
          const fill = n.state === 'done' ? '#22d3ee' : n.state === 'active' ? 'rgba(139,92,246,0.35)' : 'rgba(10,16,32,0.9)'
          const stroke = n.state === 'locked' ? 'rgba(165,243,252,0.35)' : n.state === 'active' ? '#c4b5fd' : '#a5f3fc'
          return (
            <g key={n.label} className="transition-transform duration-500 group-hover/visual:scale-110" style={{ transformOrigin: `${n.x}px ${n.y}px`, transformBox: 'view-box' }}>
              {n.state === 'active' && <polygon points={hexPoints(n.x, n.y, 30)} fill="none" stroke="#c4b5fd" strokeOpacity="0.5" className="animate-pulse-dot" style={{ transformOrigin: `${n.x}px ${n.y}px` }} />}
              <polygon points={hexPoints(n.x, n.y, 22)} fill={fill} stroke={stroke} strokeWidth="1.5" strokeDasharray={n.state === 'locked' ? '3 3' : undefined} style={n.state !== 'locked' ? { filter: `drop-shadow(0 0 8px ${stroke})` } : undefined} />
              <text x={n.x} y={n.y + 4} textAnchor="middle" fontSize="11" fontWeight="600" fontFamily="JetBrains Mono, monospace" fill={n.state === 'done' ? '#02040b' : '#e6f1ff'}>
                {n.label}
              </text>
            </g>
          )
        })}

        <text x="20" y="28" fill="#a5f3fc" fontSize="10" letterSpacing="2" fontFamily="JetBrains Mono, monospace">
          MISSION MAP // SAMPLE
        </text>
        <text x="20" y="44" fill="#8493b4" fontSize="10" letterSpacing="1.5" fontFamily="JetBrains Mono, monospace">
          2 / 6 CLEARED
        </text>
      </svg>
    </DrawOnView>
  )
}
