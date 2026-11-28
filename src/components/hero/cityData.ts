// Deterministic skyline geometry, generated once at module load.
// One path per concern per layer keeps the DOM tiny while the scene stays rich.

function mulberry32(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const CITY_W = 1440
export const CITY_H = 460

interface LayerOpts {
  seed: number
  minW: number
  maxW: number
  minH: number
  maxH: number
  windows: boolean
  /** probability a window cell is lit */
  lit: number
  landmark?: { x: number; w: number; h: number }
}

export interface CityLayer {
  silhouette: string
  edges: string
  windows: string
  twinkle: string
  antennas: { x: number; y: number }[]
}

export function buildLayer(o: LayerOpts): CityLayer {
  const rnd = mulberry32(o.seed)
  let x = -20
  let silhouette = ''
  let edges = ''
  let windows = ''
  let twinkle = ''
  const antennas: { x: number; y: number }[] = []

  const addBuilding = (bx: number, bw: number, bh: number) => {
    const top = CITY_H - bh
    silhouette += `M${bx} ${CITY_H}V${top}H${bx + bw}V${CITY_H}Z`
    edges += `M${bx} ${top}H${bx + bw}`
    if (bh > o.maxH * 0.75 && rnd() > 0.5) {
      const ax = bx + bw / 2
      silhouette += `M${ax - 1} ${top}V${top - 26}H${ax + 1}V${top}Z`
      antennas.push({ x: ax, y: top - 26 })
    }
    if (!o.windows) return
    const cell = 9
    for (let wy = top + 10; wy < CITY_H - 8; wy += cell) {
      for (let wx = bx + 6; wx < bx + bw - 6; wx += cell) {
        const r = rnd()
        if (r < o.lit) {
          const d = `M${wx} ${wy}h3v4h-3z`
          if (r < o.lit * 0.07) twinkle += d
          else windows += d
        }
      }
    }
  }

  while (x < CITY_W + 20) {
    const w = o.minW + rnd() * (o.maxW - o.minW)
    if (o.landmark && x + w > o.landmark.x && x < o.landmark.x + o.landmark.w) {
      x = o.landmark.x
      addBuilding(x, o.landmark.w, o.landmark.h)
      // stepped crown
      const crown = o.landmark.w * 0.55
      const cx = x + (o.landmark.w - crown) / 2
      const top = CITY_H - o.landmark.h
      silhouette += `M${cx} ${top}V${top - 34}H${cx + crown}V${top}Z`
      edges += `M${cx} ${top - 34}H${cx + crown}`
      const sx = x + o.landmark.w / 2
      silhouette += `M${sx - 1.5} ${top - 34}V${top - 96}H${sx + 1.5}V${top - 34}Z`
      antennas.push({ x: sx, y: top - 96 })
      x += o.landmark.w + 2
      continue
    }
    const h = o.minH + rnd() * (o.maxH - o.minH)
    addBuilding(x, w, h)
    x += w + 1 + rnd() * 5
  }

  return { silhouette, edges, windows, twinkle, antennas }
}

export const LANDMARK = { x: 905, w: 92, h: 360 }

export const FAR_LAYER = buildLayer({ seed: 11, minW: 26, maxW: 60, minH: 90, maxH: 250, windows: false, lit: 0 })
export const MID_LAYER = buildLayer({ seed: 29, minW: 34, maxW: 74, minH: 110, maxH: 300, windows: true, lit: 0.18 })
export const NEAR_LAYER = buildLayer({
  seed: 53,
  minW: 40,
  maxW: 96,
  minH: 70,
  maxH: 260,
  windows: true,
  lit: 0.3,
  landmark: LANDMARK,
})

export const STARS = (() => {
  const rnd = mulberry32(7)
  return Array.from({ length: 70 }, () => ({
    x: rnd() * 100,
    y: rnd() * 70,
    r: 0.5 + rnd() * 1.1,
    twinkle: rnd() > 0.7,
    delay: rnd() * 4,
    o: 0.25 + rnd() * 0.6,
  }))
})()
