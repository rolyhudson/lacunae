// The zoom's model (3.7), ported from sketches/unreasonable/src/App.tsx: items from the content data, the
// content-weighted scroll warp, the time strip, and the drawing weights. No React, no DOM: the prerender
// imports this too.
//
// One continuous zoom, 20 cm to 3000 km. Scroll maps to log10 of the frame width through a content-weighted
// warp (built below ITEMS): scales with projects in view get more scroll, empty ones less.
import type { CSSProperties } from 'react'
import { projects } from '../content'
import { BAND_FROM, bandOf, type BandId } from '../content/bands'
import { fmtSize } from '../design/numbers'

export { fmtSize }
export const LOG_MIN = -0.7
export const LOG_MAX = 6.5
export const YEARS = [2006, 2020] as const // strip runs to the end of 2019; each year is one slot

export interface Item {
  slug: string
  title: string
  year: number
  band: BandId
  size: number
  model: boolean
  place: string | null
  /** projects of nearly the same size share a square; their labels stack */
  group: number
}

export const ITEMS: Item[] = (() => {
  const rows = projects.flatMap((p) =>
    p.zoom.map((z) => ({ slug: p.slug, title: z.title, year: z.year, band: bandOf(z.size), size: z.size, model: z.basis === 'model', place: z.place, group: 0 })),
  )
  rows.sort((a, b) => a.size - b.size)
  let g = 0
  rows.forEach((r, i) => {
    if (i > 0 && Math.log10(r.size / rows[i - 1].size) > 0.08) g++
    r.group = g
  })
  return rows
})()

export const groupItems = (g: number) => ITEMS.filter((i) => i.group === g).sort((a, b) => a.year - b.year)

// Non-linear zoom (review A3/A4). Scroll distance per unit of log-width is a floor plus a bump
// around each size group's best-viewed frame (project about a third of the frame). sqrt keeps
// the crowded stadium range from swallowing the whole runway. CDF[i] is scroll progress at GRID[i].
const WARP = (() => {
  const n = 721
  const GRID = Array.from({ length: n }, (_, i) => LOG_MIN + (i / (n - 1)) * (LOG_MAX - LOG_MIN))
  const centres = [...new Set(ITEMS.map((i) => i.group))].map((g) => Math.log10(Math.max(...ITEMS.filter((i) => i.group === g).map((i) => i.size))) + 0.45)
  const FLOOR = 0.08 // empty scales still move, just fast
  const SIGMA = 0.32 // in decades
  const dens = GRID.map((L) => FLOOR + Math.sqrt(centres.reduce((a, c) => a + Math.exp(-0.5 * ((L - c) / SIGMA) ** 2), 0)))
  const CDF = [0]
  for (let i = 1; i < n; i++) CDF.push(CDF[i - 1] + (dens[i - 1] + dens[i]) / 2)
  const total = CDF[n - 1]
  for (let i = 0; i < n; i++) CDF[i] /= total
  return { GRID, CDF }
})()

// Piecewise-linear lookup in either direction; the two are exact inverses, so #w= links land exactly.
function lerpTable(xs: number[], ys: number[], x: number) {
  if (x <= xs[0]) return ys[0]
  if (x >= xs[xs.length - 1]) return ys[ys.length - 1]
  let lo = 0
  let hi = xs.length - 1
  while (hi - lo > 1) {
    const m = (lo + hi) >> 1
    if (xs[m] <= x) lo = m
    else hi = m
  }
  const t = (x - xs[lo]) / (xs[hi] - xs[lo] || 1)
  return ys[lo] + t * (ys[hi] - ys[lo])
}
export const logToProgress = (L: number) => lerpTable(WARP.GRID, WARP.CDF, L)
export const progressToLog = (p: number) => lerpTable(WARP.CDF, WARP.GRID, p)

/** Scale-driven type: frame readout wide and light at 20 cm, narrow and heavy at 3000 km.
 *  Follows the scroll, so it never animates by itself (no reduced-motion case needed). */
export function scaleType(widthM: number) {
  const t = Math.min(1, Math.max(0, (Math.log10(widthM) + 0.7) / 7.2))
  return { '--zw': `${Math.round(110 - t * 48)}%`, '--zg': Math.round(600 + t * 300) } as CSSProperties
}

export const bandFor = (widthM: number): BandId => bandOf(widthM)
// Representative frame width per band, for the jump links.
export const BAND_FRAME: Record<BandId, number> = { component: 1.2, room: 9, building: 260, site: 3500, territory: 2_200_000 }
export const LANDING = BAND_FRAME.building
export { BAND_FROM }

// Frame that shows an item well: the item about a third of the frame width.
export const frameFor = (it: Item) => Math.min(10 ** LOG_MAX, Math.max(10 ** LOG_MIN, it.size / 0.35))

// Time strip: chronological order; items sharing a year spread across that year's slot.
export const STRIP = (() => {
  const byYear = new Map<number, Item[]>()
  for (const it of [...ITEMS].sort((a, b) => a.year - b.year || a.size - b.size)) byYear.set(it.year, [...(byYear.get(it.year) ?? []), it])
  const span = YEARS[1] - YEARS[0]
  return [...byYear.values()].flatMap((list) => list.map((it, k) => ({ it, x: ((it.year - YEARS[0] + (k + 0.5) / list.length) / span) * 100 })))
})()
export const stripLabel = (it: Item) => `${it.year} ${it.title}, ${it.model ? '' : 'about '}${fmtSize(it.size)}`

// How strongly to draw something of size s in a frame of width w: fades in when small, out when larger than the frame.
export function presence(s: number, w: number) {
  const r = s / w
  if (r < 0.006 || r > 1.8) return 0
  if (r < 0.06) return (r - 0.006) / 0.054
  if (r > 1) return (1.8 - r) / 0.8
  return 1
}
