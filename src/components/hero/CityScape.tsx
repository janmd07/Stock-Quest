import { motion, useReducedMotion, useTransform, type MotionValue } from 'framer-motion'
import { CITY_H, CITY_W, FAR_LAYER, LANDMARK, MID_LAYER, NEAR_LAYER, STARS, type CityLayer } from './cityData'

function Layer({
  layer,
  fill,
  edge,
  windowColor,
  twinkleColor,
  y,
  className,
}: {
  layer: CityLayer
  fill: string
  edge: string
  windowColor?: string
  twinkleColor?: string
  y: MotionValue<number>
  className?: string
}) {
  return (
    <motion.svg
      aria-hidden="true"
      viewBox={`0 0 ${CITY_W} ${CITY_H}`}
      preserveAspectRatio="xMidYMax slice"
      style={{ y }}
      className={`absolute inset-x-0 bottom-0 h-[52%] w-full min-h-[300px] sm:h-[60%] lg:h-[54%] ${className ?? ''}`}
    >
      <path d={layer.silhouette} fill={fill} />
      <path d={layer.edges} stroke={edge} strokeWidth="1.2" fill="none" />
      {windowColor && <path d={layer.windows} fill={windowColor} opacity="0.85" />}
      {twinkleColor && <path d={layer.twinkle} fill={twinkleColor} className="animate-twinkle" />}
      {layer.antennas.map((a) => (
        <circle key={`${a.x}-${a.y}`} cx={a.x} cy={a.y} r="2.2" fill="#fb7185" className="animate-pulse-dot" />
      ))}
    </motion.svg>
  )
}

export function CityScape({ scrollYProgress }: { scrollYProgress: MotionValue<number> }) {
  const reduce = useReducedMotion()
  const k = reduce ? 0 : 1
  const yOrb = useTransform(scrollYProgress, [0, 1], [0, 180 * k])
  const yStars = useTransform(scrollYProgress, [0, 1], [0, 90 * k])
  const yFar = useTransform(scrollYProgress, [0, 1], [0, 110 * k])
  const yMid = useTransform(scrollYProgress, [0, 1], [0, 60 * k])
  const yNear = useTransform(scrollYProgress, [0, 1], [0, 20 * k])

  // Beam sits over the landmark tower (percentage of the scene width)
  const beamLeft = `${((LANDMARK.x + LANDMARK.w / 2) / CITY_W) * 100}%`

  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
      {/* sky */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_90%_60%_at_65%_85%,rgba(139,92,246,0.45),transparent_60%),radial-gradient(ellipse_70%_50%_at_30%_100%,rgba(47,107,255,0.4),transparent_65%),linear-gradient(180deg,#02040b_0%,#050a1c_45%,#0a1236_85%,#10163f_100%)]" />

      {/* stars */}
      <motion.svg style={{ y: yStars }} className="absolute inset-x-0 top-0 h-[75%] w-full" preserveAspectRatio="none">
        {STARS.map((s, i) => (
          <circle
            key={i}
            cx={`${s.x}%`}
            cy={`${s.y}%`}
            r={s.r}
            fill="#cfe6ff"
            opacity={s.o}
            className={s.twinkle ? 'animate-twinkle' : undefined}
            style={s.twinkle ? { animationDelay: `${s.delay}s` } : undefined}
          />
        ))}
      </motion.svg>

      {/* holographic market orb: the focal point */}
      <motion.div
        style={{ y: yOrb }}
        className="absolute left-1/2 top-[8%] aspect-square w-[min(130vw,860px)] -translate-x-1/2 lg:left-[64%] lg:top-[2%]"
      >
        <div className="animate-breathe absolute inset-[8%] rounded-full bg-[radial-gradient(closest-side,rgba(99,102,241,0.55),rgba(47,107,255,0.22)_55%,transparent_75%)] blur-2xl" />
        <div className="absolute inset-[16%] rounded-full border border-cyan-300/30 shadow-[0_0_80px_rgba(34,211,238,0.25),inset_0_0_80px_rgba(47,107,255,0.3)]" />
        <div className="animate-spin-slow absolute inset-[8%] rounded-full border border-dashed border-cyan-200/25" />
        <div className="animate-spin-slower absolute inset-[2%] rounded-full border border-dotted border-violet-300/30" />
        <div className="absolute inset-[26%] rounded-full bg-[radial-gradient(circle_at_35%_30%,rgba(165,243,252,0.22),rgba(30,58,150,0.35)_55%,rgba(5,8,19,0.2))]" />
        <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full">
          <defs>
            <linearGradient id="orb-line" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#8b5cf6" />
              <stop offset="0.6" stopColor="#38bdf8" />
              <stop offset="1" stopColor="#a5f3fc" />
            </linearGradient>
            <clipPath id="orb-clip">
              <circle cx="200" cy="200" r="104" />
            </clipPath>
          </defs>
          <g clipPath="url(#orb-clip)" opacity="0.9">
            {[150, 175, 200, 225, 250].map((y) => (
              <line key={y} x1="90" x2="310" y1={y} y2={y} stroke="rgba(165,243,252,0.14)" />
            ))}
            <path
              d="M90 262 L125 240 L150 252 L182 206 L210 220 L242 170 L270 184 L312 128"
              pathLength={1}
              fill="none"
              stroke="url(#orb-line)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="animate-draw"
              style={{ filter: 'drop-shadow(0 0 6px rgba(56,189,248,0.9))' }}
            />
          </g>
          <circle cx="312" cy="128" r="4" fill="#a5f3fc" className="animate-pulse-dot" />
        </svg>
      </motion.div>

      {/* skyline layers, far to near */}
      <Layer layer={FAR_LAYER} fill="#0b1334" edge="rgba(108,155,255,0.25)" y={yFar} className="opacity-90" />
      <Layer layer={MID_LAYER} fill="#070d26" edge="rgba(56,189,248,0.45)" windowColor="#6c9bff" twinkleColor="#a5f3fc" y={yMid} />

      {/* light beam from the landmark tower */}
      <div
        className="absolute bottom-[34%] h-[min(70%,460px)] w-[2px] -translate-x-1/2 opacity-60 lg:opacity-100 bg-gradient-to-t from-cyan-200 via-cyan-300/50 to-transparent"
        style={{ left: beamLeft, boxShadow: '0 0 24px 6px rgba(34,211,238,0.35)' }}
      />

      <Layer layer={NEAR_LAYER} fill="#03060f" edge="rgba(165,243,252,0.75)" windowColor="#38bdf8" twinkleColor="#fde68a" y={yNear} />

      {/* reflective ground grid */}
      <div className="absolute inset-x-0 bottom-0 h-[16%] overflow-hidden">
        <div className="grid-floor absolute inset-x-[-30%] bottom-0 h-[260%]" />
        <div className="absolute inset-0 bg-gradient-to-t from-brand/30 via-transparent to-transparent" />
      </div>

      {/* scrim keeps hero copy readable over the skyline */}
      <div className="absolute inset-0 bg-[linear-gradient(to_top,rgba(2,4,11,0.55)_0%,transparent_45%)] lg:bg-[linear-gradient(to_right,rgba(2,4,11,0.78)_0%,rgba(2,4,11,0.45)_38%,transparent_62%),linear-gradient(to_top,rgba(2,4,11,0.5)_0%,transparent_40%)]" />
      <div className="vignette absolute inset-0" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-void to-transparent" />
    </div>
  )
}
