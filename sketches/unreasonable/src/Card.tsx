import { useEffect, useRef } from 'react'
import { PROJECTS } from '../../plausible/src/projects'
import { fmtSize } from './sizes'
import Nums from '../../../src/design/Nums'
import { usePalette } from '../../../src/design/tokens'

// Preview card: the zoom-to-page handoff (review A7). Opens in place; "Open" goes on to the page.

export interface CardItem { title: string; year: number; size: number; model: boolean }
export interface PlanGeo { bowl: Float32Array | null; sg50: Float32Array | null }

// Each sketch runs on its own fixed port (see package.json), so stand-in pages can link across.
const sketch = (port: number, hash = '') => `${window.location.protocol}//${window.location.hostname}:${port}/${hash}`
const PAGES: Record<string, string> = {
  SG50: sketch(5181, '#/sg50'), // Plausible object page
  'Seating Bowl Generator': sketch(5182), // Stretch consequence page
}

// One line that states what the work shows. SG50 and bowl checked by Roly 2026-12-22; the rest are not written yet (5.4).
const CONSEQUENCE: Record<string, string> = {
  SG50: 'Ten dated steps, 4 May to 18 June 2015: the structure refined until it could be built.',
  'Seating Bowl Generator': 'Change the bowl and the view from about 15000 seats is scored again.',
}

function drawPlan(c: HTMLCanvasElement, title: string, geo: PlanGeo, ink: string) {
  const pts = title === 'SG50' ? geo.sg50 : title === 'Seating Bowl Generator' ? geo.bowl : null
  if (!pts) return false
  const sg = title === 'SG50' // SG50 linework: plan = (x, z), stride 3 per end; bowl: plan = (x, -y)
  const X = (i: number) => pts[i]
  const Y = (i: number) => (sg ? pts[i + 2] : -pts[i + 1])
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity
  for (let i = 0; i < pts.length; i += 3) { x0 = Math.min(x0, X(i)); x1 = Math.max(x1, X(i)); y0 = Math.min(y0, Y(i)); y1 = Math.max(y1, Y(i)) }
  const dpr = window.devicePixelRatio || 1
  const w = c.clientWidth, h = c.clientHeight
  c.width = w * dpr; c.height = h * dpr
  const ctx = c.getContext('2d')!
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  const k = Math.min((w - 12) / (x1 - x0 || 1), (h - 12) / (y1 - y0 || 1))
  const ox = (w - (x1 - x0) * k) / 2 - x0 * k
  const oy = (h - (y1 - y0) * k) / 2 - y0 * k
  ctx.fillStyle = ctx.strokeStyle = ink
  ctx.lineWidth = 1
  if (sg) {
    ctx.globalAlpha = 0.85
    ctx.beginPath()
    for (let i = 0; i < pts.length; i += 6) { ctx.moveTo(ox + X(i) * k, oy + Y(i) * k); ctx.lineTo(ox + X(i + 3) * k, oy + Y(i + 3) * k) }
    ctx.stroke()
  } else {
    ctx.globalAlpha = 0.5
    for (let i = 0; i < pts.length; i += 9) ctx.fillRect(ox + X(i) * k, oy + Y(i) * k, 1, 1)
  }
  return true
}

export function Card({ items, pick, geo, onPick, onClose }: {
  items: CardItem[] // the projects sharing the clicked square
  pick: CardItem | null // the chosen one, or null to choose among items
  geo: PlanGeo
  onPick: (it: CardItem | null) => void
  onClose: () => void
}) {
  const box = useRef<HTMLDivElement>(null)
  const plan = useRef<HTMLCanvasElement>(null)

  // Focus moves into the card when it opens or its content changes; Esc closes (focus return is the caller's job).
  // Keyed on content, not array identity: the parent rebuilds items on every scroll frame.
  const content = `${pick?.title ?? ''}|${items.map((i) => i.title).join()}`
  useEffect(() => { box.current?.querySelector<HTMLElement>('h2, .pick button')?.focus() }, [content])
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const hasPlan = !!pick && (pick.title === 'SG50' || pick.title === 'Seating Bowl Generator')
  const { ink } = usePalette()
  useEffect(() => {
    if (pick && plan.current) drawPlan(plan.current, pick.title, geo, ink)
  }, [pick, geo, ink])

  const meta = pick && PROJECTS.find((p) => p.title === pick.title)
  const href = pick && PAGES[pick.title]

  return (
    <div ref={box} className="card" role="dialog" aria-modal="false" aria-label={pick ? pick.title : `${items.length} projects at this size`}>
      <button type="button" className="x" onClick={onClose} aria-label="Close">&times;</button>
      {!pick ? (
        <>
          <p className="eyebrow">{items.length} projects at about {fmtSize(Math.max(...items.map((i) => i.size)))}</p>
          <ul className="pick">
            {items.map((it) => (
              <li key={it.title}><button type="button" onClick={() => onPick(it)}><span>{it.year}</span> {it.title}</button></li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <p className="eyebrow">
            {pick.year}{meta?.place ? ` \u00b7 ${meta.place}` : ''}{' \u00b7 '}{pick.model ? `${fmtSize(pick.size)} (measured)` : `\u2248 ${fmtSize(pick.size)}`}
          </p>
          <h2 tabIndex={-1}>{pick.title}</h2>
          {CONSEQUENCE[pick.title]
            ? <p className="says"><Nums>{CONSEQUENCE[pick.title]}</Nums></p>
            : <p className="says todo">Consequence line not written yet.</p>}
          {hasPlan && <canvas ref={plan} className="plan" role="img" aria-label={`Plan of ${pick.title}, from the project model`} />}
          <div className="acts">
            {href ? <a className="open" href={href}>Open</a> : <span className="open off">Page not built yet</span>}
            {items.length > 1 && <button type="button" onClick={() => onPick(null)}>Others at this size</button>}
          </div>
        </>
      )}
    </div>
  )
}
