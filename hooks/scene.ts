// A quiet snowy night with one glowing Christmas tree. Its lights go out one by
// one as the 5-hour usage climbs; at 100 percent the tree is dark.

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))

// A fixed pseudo-random sequence, so stars, flakes and the order the lights
// go out stay the same between redraws.
const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}

const X = 540 // the tree's centre line
const SIZE = 1.17 // the whole tree, grown from where it stands
const DROP = 48 // how far the tree stands below its drawn base, so the star clears the top
const TIERS: [number, number, number][] = [
  // top, bottom, half width
  [196, 330, 78],
  [268, 440, 128],
  [366, 552, 178],
  [466, 662, 224],
  [566, 764, 266],
]
const COLORS = ['#ffd27a', '#ffb457', '#ff7a6b', '#fff1cf']

type Bulb = { x: number; y: number; color: number }

// The bulbs sit on draped garlands, one or two per tier.
const garlands = () => {
  const wires: string[] = []
  const bulbs: Bulb[] = []
  TIERS.forEach(([top, bottom, hw], t) => {
    const h = bottom - top
    const rows = t < 2 ? [0.62] : [0.42, 0.8]
    rows.forEach((r, k) => {
      const w = hw * (0.25 + 0.7 * r)
      const y0 = top + h * r + (k % 2 === 0 ? -8 : 6)
      const x0 = X - w
      const x1 = X + w
      const y1 = y0 + (t % 2 === 0 ? 14 : -12)
      const cx = X
      const cy = Math.max(y0, y1) + 30
      wires.push(`M${x0.toFixed(0)} ${y0.toFixed(0)}Q${cx} ${cy.toFixed(0)} ${x1.toFixed(0)} ${y1.toFixed(0)}`)
      const count = Math.max(5, Math.round((2 * w) / 30))
      for (let i = 0; i <= count; i++) {
        const u = i / count
        const x = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * cx + u * u * x1
        const y = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * cy + u * u * y1
        bulbs.push({ x, y, color: (i + t + k) % COLORS.length })
      }
    })
  })
  return { wires, bulbs }
}

const TREE = garlands()
export const LIGHTS = TREE.bulbs.length

// Which bulb goes out first: a fixed shuffle, so the dark ones are scattered.
const OUT_ORDER = (() => {
  const rnd = seeded(11)
  const order = TREE.bulbs.map((_, i) => i)
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    const a = order[i] as number
    order[i] = order[j] as number
    order[j] = a
  }
  return order
})()

export const lightsOn = (used: number | undefined) =>
  LIGHTS - Math.round(LIGHTS * clamp((used ?? 0) / 100))

const CSS = `
.fall{animation:fall 14s linear infinite}
@keyframes fall{from{transform:translateY(0)}to{transform:translateY(990px)}}
.sway{animation:sway 5s ease-in-out infinite alternate}
@keyframes sway{from{transform:translateX(-14px)}to{transform:translateX(14px)}}
.tw{animation:tw 4s ease-in-out infinite alternate}
@keyframes tw{from{opacity:1}to{opacity:.5}}
.breathe{animation:breathe 7s ease-in-out infinite alternate}
@keyframes breathe{from{opacity:.75}to{opacity:1}}
.star{animation:star 9s ease-in-out infinite alternate}
@keyframes star{from{opacity:.4}to{opacity:1}}
`

const anim = (dur: number, delay: number) =>
  `style="animation-duration:${dur.toFixed(1)}s;animation-delay:-${delay.toFixed(1)}s"`

const tier = ([top, b, hw]: [number, number, number], f: number, weight: number) => {
  const h = b - top
  return (
    `<path d="M${X} ${top}C${X + hw * 0.3} ${top + h * 0.45} ${X + hw * 0.75} ${b - 24} ${X + hw} ${b}` +
    `Q${X + hw * 0.5} ${b - 16} ${X} ${b + 6}Q${X - hw * 0.5} ${b - 16} ${X - hw} ${b}` +
    `C${X - hw * 0.75} ${b - 24} ${X - hw * 0.3} ${top + h * 0.45} ${X} ${top}Z" fill="url(#needles)"/>` +
    `<path d="M${X - hw} ${b}Q${X - hw * 0.5} ${b - 16} ${X} ${b + 6}Q${X + hw * 0.5} ${b - 16} ${X + hw} ${b}" fill="none" stroke="#e8eef8" stroke-opacity=".85" stroke-width="${(5 + f * 9 * weight).toFixed(1)}" stroke-linecap="round"/>`
  )
}

const pine = (x: number, y: number, s: number) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 -70L22 -28L12 -30L30 0L-30 0L-12 -30L-22 -28Z" fill="#141c33"/>` +
  `<path d="M0 -70L9 -52L0 -56L-9 -52Z" fill="#c9d3e6" opacity=".7"/></g>`

const gift = (x: number, w: number, h: number, box: string, ribbon: string, f = 0) =>
  `<rect x="${x}" y="${790 - h}" width="${w}" height="${h}" rx="3" fill="${box}"/>` +
  `<rect x="${x + w / 2 - 4}" y="${790 - h}" width="8" height="${h}" fill="${ribbon}"/>` +
  `<rect x="${x}" y="${790 - h + h * 0.35}" width="${w}" height="7" fill="${ribbon}"/>` +
  `<path d="M${x + w / 2} ${790 - h}q-14 -14 -18 -2q4 6 18 2q14 -14 18 -2q-4 6 -18 2Z" fill="${ribbon}"/>` +
  (f > 0.05
    ? `<path d="M${x - 2} ${790 - h + 2}Q${x} ${790 - h - 6 * f} ${x + w * 0.3} ${790 - h - 8 * f}Q${x + w * 0.55} ${790 - h - 4 * f} ${x + w * 0.75} ${790 - h - 9 * f}Q${x + w + 2} ${790 - h - 5 * f} ${x + w + 2} ${790 - h + 2}Z" fill="#e8eef8"/>`
    : '')

const starPath = (cx: number, cy: number, r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    const rr = i % 2 === 0 ? r : r * 0.45
    return `${i === 0 ? 'M' : 'L'}${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`
  }).join('') + 'Z'

const PINES: [number, number, number][] = [
  [40, 670, 0.7], [880, 662, 0.9], [960, 652, 0.7], [1160, 646, 1], [1250, 654, 0.75], [1420, 650, 0.85], [1530, 640, 0.8],
]

// How many steps the settled snow is drawn in, from none to a deep blanket.
export const SNOW_LEVELS = 10

export const buildScene = (lightUsage: number | undefined, fiveHour?: number, settled = 0) => {
  const f = Math.min(1, Math.max(0, settled)) // how much snow has settled, 0 to 1
  const drift = seeded(23)
  // The ground: the old curve, raised unevenly into drifts as snow settles.
  const phases = [drift() * 6.28, drift() * 6.28, drift() * 6.28]
  const ground = Array.from({ length: 17 }, (_, i) => {
    const t = i / 16
    const u = 1 - t
    const x = 3 * u * u * t * 400 + 3 * u * t * t * 820 + t * t * t * 1600
    const y0 = u * u * u * 772 + 3 * u * u * t * 742 + 3 * u * t * t * 800 + t * t * t * 760
    const n = 0.5 + 0.22 * Math.sin(x / 140 + (phases[0] ?? 0)) + 0.17 * Math.sin(x / 61 + (phases[1] ?? 0)) + 0.11 * Math.sin(x / 33 + (phases[2] ?? 0))
    return [x, y0 - f * 42 * (0.3 + 0.7 * n)] as const
  })
  let groundPath = `M0 ${(ground[0]?.[1] ?? 772).toFixed(1)}`
  for (let i = 1; i < ground.length - 1; i++) {
    const [x, y] = ground[i] as readonly [number, number]
    const [nx, ny] = ground[i + 1] as readonly [number, number]
    groundPath += `Q${x.toFixed(0)} ${y.toFixed(1)} ${((x + nx) / 2).toFixed(0)} ${((y + ny) / 2).toFixed(1)}`
  }
  groundPath += `L1600 ${(ground[ground.length - 1]?.[1] ?? 760).toFixed(1)}L1600 900L0 900Z`
  const tierSnow = TIERS.map(() => 0.6 + drift() * 0.8)
  const on = lightsOn(lightUsage)
  const glow = on / LIGHTS
  const dark = new Set(OUT_ORDER.slice(0, LIGHTS - on))
  const rnd = seeded(5)

  const stars = Array.from({ length: 40 }, (_, i) => {
    const x = (rnd() * 1600).toFixed(0)
    const y = (rnd() * 420).toFixed(0)
    const r = (0.5 + rnd() * 1.1).toFixed(1)
    return `<circle class="tw" ${anim(4 + (i % 4), i % 6)} cx="${x}" cy="${y}" r="${r}"/>`
  }).join('')

  // Three depths of snow: far flakes are small and slow, near ones larger.
  // The 5-hour usage thickens the snowfall, up to twice the quiet amount.
  const heavy = 1 + clamp((fiveHour ?? 0) / 100)
  const snow = [
    { count: 46, r: [1, 1.8], dur: [22, 30], op: 0.55, sway: 7 },
    { count: 30, r: [1.8, 2.8], dur: [15, 20], op: 0.75, sway: 5.5 },
    { count: 14, r: [3, 4.4], dur: [10, 13], op: 0.9, sway: 4.5 },
  ]
    .map(
      layer =>
        `<g class="sway" style="animation-duration:${layer.sway}s"><g fill="#ffffff" opacity="${layer.op}">` +
        Array.from({ length: Math.round(layer.count * heavy) }, () => {
          const x = (rnd() * 1640 - 20).toFixed(0)
          const [r0, r1] = layer.r as [number, number]
          const [d0, d1] = layer.dur as [number, number]
          const r = (r0 + rnd() * (r1 - r0)).toFixed(1)
          const dur = d0 + rnd() * (d1 - d0)
          return `<circle class="fall" ${anim(dur, rnd() * dur)} cx="${x}" cy="-40" r="${r}"/>`
        }).join('') +
        `</g></g>`,
    )
    .join('')

  const bulbs = TREE.bulbs
    .map((b, i) => {
      const x = b.x.toFixed(0)
      const y = b.y.toFixed(0)
      if (dark.has(i)) {
        return (
          `<circle cx="${x}" cy="${y}" r="4.6" fill="#2b313d"/>` +
          `<circle cx="${(b.x - 1.4).toFixed(1)}" cy="${(b.y - 1.6).toFixed(1)}" r="1.3" fill="#6b7386"/>`
        )
      }
      return (
        `<g class="tw" ${anim(3 + ((i * 7) % 5), (i * 1.3) % 6)}>` +
        `<circle cx="${x}" cy="${y}" r="15" fill="url(#g${b.color})"/>` +
        `<circle cx="${x}" cy="${y}" r="4.8" fill="${COLORS[b.color]}"/></g>`
      )
    })
    .join('')

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">` +
    `<style>${CSS}</style>` +
    `<defs>` +
    `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#060914"/><stop offset=".7" stop-color="#141b34"/><stop offset="1" stop-color="#1e2744"/></linearGradient>` +
    `<linearGradient id="snowg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9c4da"/><stop offset="1" stop-color="#6d7894"/></linearGradient>` +
    `<linearGradient id="hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a4664"/><stop offset="1" stop-color="#232c46"/></linearGradient>` +
    `<linearGradient id="needles" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0f2a22"/><stop offset=".55" stop-color="#17392c"/><stop offset="1" stop-color="#0c211b"/></linearGradient>` +
    `<radialGradient id="moon"><stop offset=".35" stop-color="#e9ecf5" stop-opacity=".9"/><stop offset="1" stop-color="#e9ecf5" stop-opacity="0"/></radialGradient>` +
    `<radialGradient id="warm"><stop offset="0" stop-color="#ffc46b" stop-opacity=".55"/><stop offset="1" stop-color="#ffc46b" stop-opacity="0"/></radialGradient>` +
    COLORS.map(
      (c, i) =>
        `<radialGradient id="g${i}"><stop offset="0" stop-color="${c}" stop-opacity=".85"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`,
    ).join('') +
    `</defs>` +
    `<rect width="1600" height="900" fill="url(#sky)"/>` +
    `<g fill="#ffffff" opacity=".7">${stars}</g>` +
    `<circle cx="1300" cy="150" r="90" fill="url(#moon)" opacity=".35"/><circle cx="1300" cy="150" r="30" fill="#eef1f8" opacity=".85"/>` +
    `<path d="M0 660C260 618 560 676 860 640C1120 610 1380 650 1600 626L1600 900L0 900Z" fill="url(#hill)"/>` +
    PINES.map(([x, y, s]) => pine(x, y, s)).join('') +
    `<path d="${groundPath}" fill="url(#snowg)"/>` +
    `<ellipse cx="${X}" cy="${790 + DROP}" rx="500" ry="80" fill="url(#warm)" opacity="${(0.9 * glow).toFixed(2)}"/>` +
    `<g transform="translate(${X} ${790 + DROP}) scale(${SIZE}) translate(${-X} -790)">` +
    `<g opacity="${(0.35 * glow).toFixed(2)}"><circle class="breathe" cx="${X}" cy="480" r="420" fill="url(#warm)"/></g>` +
    `<rect x="${X - 18}" y="744" width="36" height="52" rx="4" fill="#2e2018"/>` +
    TIERS.map((t, i) => tier(t, f, tierSnow[i] ?? 1)).reverse().join('') +
    `<path d="${TREE.wires.join('')}" fill="none" stroke="#0a0f0c" stroke-opacity=".7" stroke-width="1.6"/>` +
    bulbs +
    gift(X - 190, 70, 52, '#6b2230', '#d9b45a', f) +
    gift(X + 70, 58, 40, '#1f4a3a', '#e6dcc8', f) +
    gift(X + 136, 44, 30, '#7a5a2a', '#b33a3a', f) +
    (on > 0
      ? `<circle class="star" cx="${X}" cy="182" r="60" fill="url(#g0)"/><path d="${starPath(X, 182, 26)}" fill="#ffe08a"/>`
      : `<path d="${starPath(X, 182, 26)}" fill="#4a4636"/>`) +
    `</g>` +
    snow +
    `</svg>`
  )
}
