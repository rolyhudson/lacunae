import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { BANDS, BAND_FROM, PROJECTS, type BandId } from '../../plausible/src/projects'
import { SIZES, fmtSize } from './sizes'
import { Card } from './Card'
import { canvasNums } from '../../../src/design/numbers'
import { usePalette, type Palette } from '../../../src/design/tokens'

// One continuous zoom, 20 cm to 3000 km. Scroll maps to log10 of the frame width through a
// content-weighted warp (built below ITEMS): scales with projects in view get more scroll, empty ones less.
const LOG_MIN = -0.7
const LOG_MAX = 6.5
const YEARS = [2006, 2020] // strip runs to the end of 2019; each year is one slot
// Review mode: #w=260&still fixes the frame and ignores scroll (headless screenshots can't scroll).
const STILL = (() => {
  const q = new URLSearchParams(window.location.hash.slice(1))
  return q.has('still') ? Number(q.get('w')) || 0 : 0
})()

const dataUrl = (p: string) => `${import.meta.env.BASE_URL}data/${p}`
const f32 = (p: string) => fetch(dataUrl(p)).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status))).then((b) => new Float32Array(b))

interface Item { title: string; year: number; band: BandId; size: number; model: boolean; group: number }

// Projects of nearly the same size share a square; their labels stack.
const ITEMS: Item[] = (() => {
  const rows = PROJECTS.map((p) => ({ title: p.title, year: p.year, band: p.band, size: SIZES[p.title]?.m ?? 1, model: SIZES[p.title]?.basis === 'model', group: 0 }))
  rows.sort((a, b) => a.size - b.size)
  let g = 0
  rows.forEach((r, i) => { if (i > 0 && Math.log10(r.size / rows[i - 1].size) > 0.08) g++; r.group = g })
  return rows
})()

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
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (xs[m] <= x) lo = m; else hi = m }
  const t = (x - xs[lo]) / (xs[hi] - xs[lo] || 1)
  return ys[lo] + t * (ys[hi] - ys[lo])
}
const logToProgress = (L: number) => lerpTable(WARP.GRID, WARP.CDF, L)
const progressToLog = (p: number) => lerpTable(WARP.CDF, WARP.GRID, p)

/** Scale-driven type: frame readout wide and light at 20 cm, narrow and heavy at 3000 km.
 *  Follows the scroll, so it never animates by itself (no reduced-motion case needed). */
function scaleType(widthM: number) {
  const t = Math.min(1, Math.max(0, (Math.log10(widthM) + 0.7) / 7.2))
  return { '--zw': `${Math.round(110 - t * 48)}%`, '--zg': Math.round(600 + t * 300) } as CSSProperties
}

function bandFor(widthM: number): BandId {
  if (widthM < BAND_FROM.room) return 'component'
  if (widthM < BAND_FROM.building) return 'room'
  if (widthM < BAND_FROM.site) return 'building'
  if (widthM < BAND_FROM.territory) return 'site'
  return 'territory'
}
// Representative frame width per band, for the jump links.
const BAND_FRAME: Record<BandId, number> = { component: 1.2, room: 9, building: 260, site: 3500, territory: 2_200_000 }
const LANDING = BAND_FRAME.building

// Frame that shows an item well: the item about a third of the frame width.
const frameFor = (it: Item) => Math.min(10 ** LOG_MAX, Math.max(10 ** LOG_MIN, it.size / 0.35))

// Time strip: chronological order; items sharing a year spread across that year's slot.
const STRIP = (() => {
  const byYear = new Map<number, Item[]>()
  for (const it of [...ITEMS].sort((a, b) => a.year - b.year || a.size - b.size)) byYear.set(it.year, [...(byYear.get(it.year) ?? []), it])
  const span = YEARS[1] - YEARS[0]
  return [...byYear.values()].flatMap((list) => list.map((it, k) => ({ it, x: ((it.year - YEARS[0] + (k + 0.5) / list.length) / span) * 100 })))
})()
const stripLabel = (it: Item) => `${it.year} ${it.title}, ${it.model ? '' : 'about '}${fmtSize(it.size)}`

// How strongly to draw something of size s in a frame of width w: fades in when small, out when larger than the frame.
function presence(s: number, w: number) {
  const r = s / w
  if (r < 0.006 || r > 1.8) return 0
  if (r < 0.06) return (r - 0.006) / 0.054
  if (r > 1) return (1.8 - r) / 0.8
  return 1
}

interface Geo { bowl: Float32Array | null; sg50: Float32Array | null }
// What draw() put where, for click hit-testing: label rows pick one project, squares pick a size group.
type Hit = { kind: 'label'; item: Item; x: number; y: number; w: number; h: number } | { kind: 'square'; group: number; cx: number; cy: number; half: number }

function hitTest(hits: Hit[], x: number, y: number): { group: number; item: Item | null } | null {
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

function draw(ctx: CanvasRenderingContext2D, w: number, h: number, frameM: number, geo: Geo, c: Palette, hi: number | null): Hit[] {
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

  // Real geometry at true scale (plan views).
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
    // Alternate groups label inside the top edge or outside the bottom edge, so nested squares don't collide.
    const below = g % 2 === 1
    const x = Math.max(8, cx - half + 6)
    let y = below ? Math.min(h - 24 - items.length * 18, cy + half + 6) : Math.max(8, cy - half + 6)
    ctx.fillStyle = ink
    ctx.font = '700 13px "IBM Plex Mono", ui-monospace, Consolas, monospace'
    label(lo === s ? `${fmtSize(s)}` : `${fmtSize(lo)} to ${fmtSize(s)}`, x, y)
    y += 18
    ctx.font = '800 15px "Archivo Variable", "Arial Narrow", Arial, sans-serif'
    if ('fontStretch' in ctx) ctx.fontStretch = 'condensed'
    for (const it of items.sort((p, q) => p.year - q.year)) {
      const t = `${it.year}  ${it.title.toUpperCase()}  ${it.model ? '(measured)' : '\u2248 ' + fmtSize(it.size)}`
      label(canvasNums(t), x, y)
      hits.push({ kind: 'label', item: it, x, y, w: ctx.measureText(canvasNums(t)).width, h: 17 })
      y += 18
    }
  }
  ctx.globalAlpha = 1
  return hits
}

const groupItems = (g: number) => ITEMS.filter((i) => i.group === g).sort((a, b) => a.year - b.year)

export default function App() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [geo, setGeo] = useState<Geo>({ bowl: null, sg50: null })
  const [frameM, setFrameM] = useState(() => (STILL > 0 ? STILL : LANDING))
  const [missing, setMissing] = useState(false)
  const [fontsReady, setFontsReady] = useState(false)
  const palette = usePalette() // redraws when light/dark flips
  useEffect(() => {
    // Canvas text doesn't trigger a web-font load: ask for both faces, then redraw.
    Promise.all([document.fonts.load('800 15px "Archivo Variable"'), document.fonts.load('700 13px "IBM Plex Mono"')])
      .then(() => setFontsReady(true), () => setFontsReady(true))
  }, [])
  const [landed] = useState(() => frameM)
  const moved = Math.abs(Math.log10(frameM / landed)) > 0.25
  const [hi, setHi] = useState<number | null>(null) // index into STRIP: hovered or focused tick
  const [cursor, setCursor] = useState(0) // roving tab stop within the strip
  const ticks = useRef<(HTMLButtonElement | null)[]>([])
  const hits = useRef<Hit[]>([])
  const [card, setCard] = useState<{ group: number; item: Item | null } | null>(null)
  const opener = useRef<HTMLElement | null>(null) // focus returns here when the card closes

  // Scroll drives the zoom.
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      setFrameM(10 ** progressToLog(p))
    }
    // Deep link to a frame width for review: #w=260 (metres). Add &still to freeze it (screenshots).
    if (STILL > 0) return
    // Land on the Building preset (densest scale, real geometry) unless #w= asks for another frame.
    // Manual restoration, so a reload lands on the same frame instead of wherever the browser left it.
    window.history.scrollRestoration = 'manual'
    const w = Number(new URLSearchParams(window.location.hash.slice(1)).get('w')) || LANDING
    const max = document.documentElement.scrollHeight - window.innerHeight
    window.scrollTo(0, logToProgress(Math.log10(w)) * max)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  // Real geometry: bowl mesh vertices (plan = x, y) and SG50 step 4 linework (plan = x, z).
  useEffect(() => {
    Promise.all([f32('bowl/bowl.pos.bin'), f32('sg50/step-04.pos.bin')]).then(
      ([bowl, sg50]) => setGeo({ bowl, sg50 }),
      () => setMissing(true),
    )
  }, [])

  useEffect(() => {
    const c = canvas.current
    if (!c) return
    const dpr = window.devicePixelRatio || 1
    const w = c.clientWidth
    const h = c.clientHeight
    if (c.width !== w * dpr || c.height !== h * dpr) { c.width = w * dpr; c.height = h * dpr }
    const ctx = c.getContext('2d')!
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const lit = card ? card.group : hi === null ? null : STRIP[hi].it.group // open card wins over hover
    hits.current = draw(ctx, w, h, frameM, geo, palette, lit)
  }, [frameM, geo, hi, card, fontsReady, palette])

  const openCard = (group: number, item: Item | null, from: HTMLElement | null) => {
    if (!card) opener.current = from
    const all = groupItems(group)
    setCard({ group, item: item ?? (all.length === 1 ? all[0] : null) })
  }
  const closeCard = () => {
    setCard(null)
    opener.current?.focus()
  }
  const at = (e: React.MouseEvent) => {
    const r = e.currentTarget.getBoundingClientRect()
    return hitTest(hits.current, e.clientX - r.left, e.clientY - r.top)
  }

  const band = bandFor(frameM)
  const visible = ITEMS.filter((i) => presence(i.size, frameM) > 0.6)

  const jump = (b: BandId) => flyTo(BAND_FRAME[b])
  const flyTo = (frame: number) => {
    const p = logToProgress(Math.log10(frame))
    const max = document.documentElement.scrollHeight - window.innerHeight
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: p * max, behavior: reduce ? 'auto' : 'smooth' })
  }

  // One tab stop; arrows move between projects, Home/End jump to the ends, Enter/Space flies (native button).
  const onStripKey = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]
    let next = step === undefined ? -1 : Math.min(STRIP.length - 1, Math.max(0, cursor + step))
    if (e.key === 'Home') next = 0
    if (e.key === 'End') next = STRIP.length - 1
    if (next < 0) return
    e.preventDefault()
    setCursor(next)
    ticks.current[next]?.focus()
  }

  return (
    <div className="zoom">
      <div className="stick">
        <header className="top">
          <div className="mast">
            <span className="wordmark">LACUNAE</span>
            <span className="tag">Unreasonable sketch: one continuous zoom</span>
          </div>
          {/* Home statement (review D1). Past body of work: the dates frame it; LinkedIn wording on the second line. */}
          <div className="statement">
            <h1>Software that shows architects and engineers what a design decision does, from a fa&ccedil;ade panel to a country&rsquo;s climate.</h1>
            <p>Lacunae, 2006&ndash;2019 &middot; software architecture, systems engineering and computational design for architecture, engineering and construction</p>
          </div>
        </header>

        {/* Pointer path to the cards; the keyboard path is the time strip (Enter opens the same card). */}
        <canvas
          ref={canvas}
          className="world"
          aria-hidden="true"
          onClick={(e) => { const t = at(e); if (t) openCard(t.group, t.item, null); else if (card) closeCard() }}
          onMouseMove={(e) => { e.currentTarget.style.cursor = at(e) ? 'pointer' : '' }}
        />

        <div className="mid">
        <div className="hud" aria-live="polite">
          <p className="eyebrow">Frame</p>
          <p className="frame" style={scaleType(frameM)}>{fmtSize(frameM)}</p>
          <p className="eyebrow">across &middot; {BANDS.find((b) => b.id === band)!.name}</p>
          {!moved && <p className="hint">Scroll down to zoom out, up to zoom in. Every square is a project at its real size.</p>}
          {missing && <p className="hint">Model data not found: run <code>npm run sketch:data</code>.</p>}
        </div>

        <nav className="jumps" aria-label="Jump to scale">
          {BANDS.map((b) => (
            <button key={b.id} type="button" onClick={() => jump(b.id)} aria-current={b.id === band ? 'true' : undefined}>
              {b.name}
            </button>
          ))}
        </nav>
        </div>

        <div className="time" role="group" aria-label="Projects by year, 2006 to 2019. Arrow keys move, Enter zooms to the project." onKeyDown={onStripKey} onMouseLeave={() => setHi(null)}>
          {STRIP.map(({ it, x }, i) => (
            <button
              key={it.title}
              ref={(el) => { ticks.current[i] = el }}
              type="button"
              tabIndex={i === cursor ? 0 : -1}
              className={['tick', visible.includes(it) && 'on', hi === i && 'hi'].filter(Boolean).join(' ')}
              style={{ left: `${x}%` }}
              aria-label={stripLabel(it)}
              onMouseEnter={() => setHi(i)}
              onFocus={() => { setHi(i); setCursor(i) }}
              onBlur={() => setHi(null)}
              onClick={(e) => { flyTo(frameFor(it)); openCard(it.group, it, e.currentTarget) }}
            />
          ))}
          {hi !== null && (
            <span className="tip" aria-hidden="true" style={{ left: `${Math.min(80, Math.max(0, STRIP[hi].x - 10))}%` }}>
              {stripLabel(STRIP[hi].it)}
            </span>
          )}
          {[2006, 2010, 2014, 2018].map((y) => (
            <span key={y} className="yr" style={{ left: `${((y - YEARS[0]) / (YEARS[1] - YEARS[0])) * 100}%` }}>{y}</span>
          ))}
        </div>
      </div>

      {card && (
        <Card
          items={groupItems(card.group)}
          pick={card.item}
          geo={geo}
          onPick={(it) => setCard({ group: card.group, item: it ? ITEMS.find((i) => i.title === it.title)! : null })}
          onClose={closeCard}
        />
      )}

      {/* Text equivalent of the canvas, and the no-canvas fallback. */}
      <section className="sr">
        <h2>Lacunae work, from smallest to largest</h2>
        <p>Now showing a frame {fmtSize(frameM)} across. In view: {visible.map((v) => v.title).join(', ') || 'nothing at this size'}.</p>
        <ol>
          {ITEMS.map((i) => (
            <li key={i.title}>{i.title}, {i.year}, about {fmtSize(i.size)}{i.model ? ' (measured from the model)' : ''}</li>
          ))}
        </ol>
      </section>
      <div className="runway" aria-hidden="true" />
    </div>
  )
}
