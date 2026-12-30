// The zoom's canvas drawing and hit-testing (3.7), ported from the Unreasonable sketch. Two changes, both
// confirmed in the 1.5 wireframes (proposal 3): a square gets its name only when the name fits inside it and
// clears the next square in; otherwise it has no label, and a tap or click still opens its card.
import { canvasNums } from '../design/numbers'
import type { Palette } from '../design/tokens'
import { ITEMS, fmtSize, presence, type Item } from './model'

export interface Geo {
  bowl: Float32Array | null
  sg50: Float32Array | null
}
// What draw() put where, for click hit-testing: label rows pick one project, squares pick a size group.
export type Hit =
  | { kind: 'label'; item: Item; x: number; y: number; w: number; h: number }
  | { kind: 'square'; group: number; cx: number; cy: number; half: number }
type Rect = { x: number; y: number; w: number; h: number }

export function hitTest(hits: Hit[], x: number, y: number): { group: number; item: Item | null } | null {
  for (const h of hits) if (h.kind === 'label' && x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return { group: h.item.group, item: h.item }
  const squares = hits.filter((h): h is Extract<Hit, { kind: 'square' }> => h.kind === 'square')
  // Nearest edge within 10 px wins; otherwise the smallest square containing the point.
  let best: { group: number; d: number } | null = null
  for (const q of squares) {
    const d = Math.abs(Math.max(Math.abs(x - q.cx), Math.abs(y - q.cy)) - q.half)
    if (d <= 10 && (!best || d < best.d)) best = { group: q.group, d }
  }
  if (best) return { group: best.group, item: null }
  const inside = squares.filter((q) => Math.abs(x - q.cx) <= q.half && Math.abs(y - q.cy) <= q.half).sort((a, b) => a.half - b.half)
  return inside.length ? { group: inside[0].group, item: null } : null
}

const overlap = (a: Rect, b: Rect) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h
const within = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y && a.x + a.w <= b.x + b.w && a.y + a.h <= b.y + b.h
/** A label crosses a square's outline when it overlaps the square without sitting wholly inside it. */
const crosses = (label: Rect, sq: Rect) => overlap(label, sq) && !within(label, sq)

const LINE = 18
const MONO = '700 13px "IBM Plex Mono", ui-monospace, Consolas, monospace'
const CONDENSED = '800 15px "Archivo Variable", "Arial Narrow", Arial, sans-serif'

export function draw(ctx: CanvasRenderingContext2D, w: number, h: number, frameM: number, geo: Geo, c: Palette, hi: number | null): Hit[] {
  const { ink, wash } = c
  const hits: Hit[] = []
  ctx.clearRect(0, 0, w, h)
  const px = (Math.min(w, h) * 0.78) / frameM // pixels per metre
  const cx = w / 2
  const cy = h / 2

  // Highlight from the time strip: a light grey fill under everything, so geometry and nested squares stay on top.
  if (hi !== null) {
    const s = Math.max(...ITEMS.filter((i) => i.group === hi).map((i) => i.size))
    if (presence(s, frameM) > 0) {
      const half = (s * px) / 2
      ctx.globalAlpha = 1
      ctx.fillStyle = wash
      ctx.fillRect(cx - half, cy - half, half * 2, half * 2)
    }
  }

  // Real geometry at true scale (plan views): the bowl (229 m) and SG50 step 4 (61 m).
  const bowlA = presence(229, frameM)
  if (geo.bowl && bowlA > 0) {
    ctx.fillStyle = ink
    ctx.globalAlpha = bowlA * 0.55
    const step = px * 229 > 900 ? 3 : 6 // fewer points when small
    for (let i = 0; i < geo.bowl.length; i += 3 * step) ctx.fillRect(cx + geo.bowl[i] * px, cy - geo.bowl[i + 1] * px, 1.2, 1.2)
  }
  const sgA = presence(61, frameM)
  if (geo.sg50 && sgA > 0) {
    ctx.strokeStyle = ink
    ctx.lineWidth = 1
    ctx.globalAlpha = sgA * 0.85
    ctx.beginPath()
    const a = geo.sg50
    for (let i = 0; i < a.length; i += 6) {
      ctx.moveTo(cx + a[i] * px, cy + a[i + 2] * px)
      ctx.lineTo(cx + a[i + 3] * px, cy + a[i + 5] * px)
    }
    ctx.stroke()
  }

  // Every project as a square of its size; labels stack per size group.
  const groups = new Map<number, Item[]>()
  for (const it of ITEMS) groups.set(it.group, [...(groups.get(it.group) ?? []), it])
  const squares: Rect[] = []
  const placed: Rect[] = []
  for (const items of groups.values()) {
    const s = Math.max(...items.map((i) => i.size))
    if (presence(s, frameM) > 0) {
      const half = (s * px) / 2
      squares.push({ x: cx - half, y: cy - half, w: half * 2, h: half * 2 })
    }
  }

  ctx.textBaseline = 'top'
  ctx.lineJoin = 'round'
  // Labels get a paper-coloured halo so they stay legible over geometry.
  const label = (t: string, x: number, y: number) => {
    ctx.strokeStyle = c.paper
    ctx.lineWidth = 4
    ctx.strokeText(t, x, y)
    ctx.fillText(t, x, y)
  }
  for (const [g, items] of groups) {
    const s = Math.max(...items.map((i) => i.size))
    const lo = Math.min(...items.map((i) => i.size))
    const a = presence(s, frameM)
    if (a <= 0) continue
    const half = (s * px) / 2
    ctx.globalAlpha = a
    ctx.strokeStyle = ink
    // One line weight everywhere. Solid only when every size in the square is measured; dashed means at least one is a proposal.
    const measured = items.every((i) => i.model)
    ctx.lineWidth = 1
    ctx.setLineDash(measured ? [] : [5, 4])
    ctx.strokeRect(cx - half, cy - half, half * 2, half * 2)
    ctx.setLineDash([])
    if (a > 0.3) hits.push({ kind: 'square', group: g, cx, cy, half })
    const r = s / frameM
    if (r < 0.1 || r > 1.25) continue

    // The label block: a size line, then one row per project.
    const sorted = [...items].sort((p, q) => p.year - q.year)
    const head = lo === s ? `${fmtSize(s)}` : `${fmtSize(lo)} to ${fmtSize(s)}`
    const rows = sorted.map((it) => canvasNums(`${it.year}  ${it.title.toUpperCase()}  ${it.model ? '(measured)' : '\u2248 ' + fmtSize(it.size)}`))
    ctx.font = MONO
    let widest = ctx.measureText(head).width
    ctx.font = CONDENSED
    if ('fontStretch' in ctx) ctx.fontStretch = 'condensed'
    const widths = rows.map((t) => ctx.measureText(t).width)
    widest = Math.max(widest, ...widths)
    const blockH = (1 + rows.length) * LINE
    // Alternate groups label inside the top edge or outside the bottom edge, so nested squares don't collide.
    const below = g % 2 === 1
    const x = Math.max(8, cx - half + 6)
    const y0 = below ? Math.min(h - 24 - rows.length * LINE, cy + half + 6) : Math.max(8, cy - half + 6)
    const block: Rect = { x: x - 2, y: y0 - 2, w: widest + 4, h: blockH + 2 }
    // Confirmed rule: the name fits inside the square, and clears every other square's outline and label.
    const fits = widest + 12 <= half * 2
    const clear = !squares.some((q) => q.x !== cx - half && crosses(block, q)) && !placed.some((p) => overlap(block, p))
    if (!fits || !clear) continue
    placed.push(block)
    ctx.fillStyle = ink
    ctx.font = MONO
    label(head, x, y0)
    ctx.font = CONDENSED
    if ('fontStretch' in ctx) ctx.fontStretch = 'condensed'
    let y = y0 + LINE
    sorted.forEach((it, i) => {
      label(rows[i], x, y)
      hits.push({ kind: 'label', item: it, x, y, w: widths[i], h: 17 })
      y += LINE
    })
  }
  ctx.globalAlpha = 1
  return hits
}
