// The snow that settles on a message card: separate clumps here and there
// along the top edge, with bare card between them. Each clump has its own
// place, size and moment it first appears, so as snow settles new clumps
// show up and the old ones grow in place, never one even line.
// Drawn for a 256 by 96 viewBox whose middle 208 units tile.

export const W = 256
export const SIDE = 24

const seeded = (seed: number) => () => {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}

const r1 = (v: number) => Math.round(v * 10) / 10
const clamp = (v: number) => Math.min(1, Math.max(0, v))

export type SnowCap = { base: number; shadow: string; snow: string; crust: string }

type Clump = { left: number; right: number; height: number; droop: number; lumps: number[] }

// One clump: a rounded mound on the edge, two or three lumps along its top,
// its underside hanging a little over the edge.
const clumpPath = (c: Clump, base: number, shift: number, crust: boolean) => {
  const w = c.right - c.left
  const pts: [number, number][] = [[c.left, base]]
  const n = c.lumps.length
  c.lumps.forEach((lift, i) => {
    const x = c.left + (w * (i + 0.5)) / n
    pts.push([x, base - c.height * lift])
  })
  pts.push([c.right, base])
  // top: from the left foot over the lumps to the right foot
  let d = `M${r1(c.left)} ${r1(base + shift)}`
  d += `C${r1(c.left + w * 0.12)} ${r1(base - c.height * 0.15)} ${r1(c.left + w * 0.18)} ${r1(pts[1]?.[1] ?? base)} ${r1(pts[1]?.[0] ?? c.left)} ${r1(pts[1]?.[1] ?? base)}`
  for (let i = 1; i < pts.length - 2; i++) {
    const [x, y] = pts[i] as [number, number]
    const [nx, ny] = pts[i + 1] as [number, number]
    d += `C${r1(x + (nx - x) * 0.4)} ${r1(y - c.height * 0.12)} ${r1(nx - (nx - x) * 0.4)} ${r1(ny - c.height * 0.12)} ${r1(nx)} ${r1(ny)}`
  }
  const [lx, ly] = pts[pts.length - 2] as [number, number]
  d += `C${r1(c.right - w * 0.18)} ${r1(ly)} ${r1(c.right - w * 0.12)} ${r1(base - c.height * 0.15)} ${r1(c.right)} ${r1(base + shift)}`
  if (crust) {
    // the lighter skin: back along the top, a little lower
    d += `C${r1(c.right - w * 0.1)} ${r1(base - c.height * 0.1)} ${r1(lx + 1)} ${r1(ly + c.height * 0.22)} ${r1(lx)} ${r1(ly + c.height * 0.25)}`
    for (let i = pts.length - 3; i >= 1; i--) {
      const [x, y] = pts[i] as [number, number]
      d += `L${r1(x)} ${r1(y + c.height * 0.25)}`
    }
    return d + 'Z'
  }
  // the underside: hangs over the edge, deepest near the middle
  d += `C${r1(c.right - w * 0.15)} ${r1(base + shift + c.droop)} ${r1(c.left + w * 0.15)} ${r1(base + shift + c.droop)} ${r1(c.left)} ${r1(base + shift)}Z`
  return d
}

// `f` is how much has settled, 0 to 1; `seed` makes each kind of card its own.
export const snowCap = (f: number, seed: number): SnowCap => {
  const rnd = seeded(seed)
  const base = 14
  const clumps: Clump[] = []

  // Lay places for clumps along one stretch, with bare gaps between them.
  const lay = (from: number, to: number) => {
    let x = from + 2 + rnd() * 10
    while (x < to - 8) {
      const room = Math.min(to - 2 - x, 18 + rnd() * 40)
      const appear = rnd() // the moment this clump first shows, 0 to 1
      const tall = 0.55 + rnd() * 0.45
      const lumps = Array.from({ length: room > 34 ? 3 : 2 }, () => 0.7 + rnd() * 0.3)
      // drawn now whether or not the clump shows, so every clump keeps its place
      const at = rnd()
      const hang = rnd()
      const grow = clamp((f - appear * 0.6 + 0.08) / 0.3)
      if (grow > 0 && room >= 6) {
        const width = room * (0.5 + 0.5 * grow)
        const left = x + (room - width) * at
        clumps.push({
          left,
          right: left + width,
          height: Math.min(base - 1, width * 0.3, (5 + 10 * f) * tall * (0.6 + 0.4 * grow)),
          droop: 0.8 + grow * (1 + hang * 2.5),
          lumps,
        })
      }
      x += room + 2 + rnd() * 16
    }
  }
  lay(0, SIDE)
  lay(SIDE, W - SIDE)
  lay(W - SIDE, W)

  const join = (shift: number, crust: boolean) => clumps.map(c => clumpPath(c, base, shift, crust)).join('')
  // A path with no clumps yet still needs whole path data: a dot off the card.
  const none = 'M0 0Z'
  return {
    base,
    shadow: clumps.length > 0 ? join(0.7, false) : none,
    snow: clumps.length > 0 ? join(0, false) : none,
    crust: clumps.length > 0 ? join(0, true) : none,
  }
}
