// Preview card: the zoom-to-page handoff (review A7, decided 2026-12-23). Opens in place; "Open" is a real
// link to the page, and the plan drawing carries over as the page's hero through a view transition
// (the shared name is `sq-<slug>`; 3.4 sets the same name on the page hero). A plain cut under reduced
// motion or without support.
import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { projectBySlug } from '../content'
import Nums from '../design/Nums'
import { usePalette } from '../design/tokens'
import type { Geo } from './draw'
import { fmtSize, type Item } from './model'

// Only these two have geometry to draw a plan from.
const PLAN: Record<string, 'sg50' | 'bowl'> = { sg50: 'sg50', 'seating-bowl-generator': 'bowl' }

function drawPlan(c: HTMLCanvasElement, kind: 'sg50' | 'bowl', geo: Geo, ink: string) {
  const pts = kind === 'sg50' ? geo.sg50 : geo.bowl
  if (!pts || !ink) return
  const sg = kind === 'sg50' // SG50 linework: plan = (x, z), stride 3 per end; bowl: plan = (x, -y)
  const X = (i: number) => pts[i]
  const Y = (i: number) => (sg ? pts[i + 2] : -pts[i + 1])
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity
  for (let i = 0; i < pts.length; i += 3) {
    x0 = Math.min(x0, X(i)); x1 = Math.max(x1, X(i)); y0 = Math.min(y0, Y(i)); y1 = Math.max(y1, Y(i))
  }
  const dpr = window.devicePixelRatio || 1
  const w = c.clientWidth, h = c.clientHeight
  c.width = w * dpr
  c.height = h * dpr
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
    for (let i = 0; i < pts.length; i += 6) {
      ctx.moveTo(ox + X(i) * k, oy + Y(i) * k)
      ctx.lineTo(ox + X(i + 3) * k, oy + Y(i + 3) * k)
    }
    ctx.stroke()
  } else {
    ctx.globalAlpha = 0.5
    for (let i = 0; i < pts.length; i += 9) ctx.fillRect(ox + X(i) * k, oy + Y(i) * k, 1, 1)
  }
}

export default function Card({ items, pick, geo, onPick, onClose }: {
  items: Item[] // the projects sharing the clicked square
  pick: Item | null // the chosen one, or null to choose among items
  geo: Geo
  onPick: (it: Item | null) => void
  onClose: () => void
}) {
  const box = useRef<HTMLDivElement>(null)
  const plan = useRef<HTMLCanvasElement>(null)

  // Focus moves into the card when it opens or its content changes; Esc closes (focus return is the caller's job).
  // Keyed on content, not array identity: the parent rebuilds items on every scroll frame.
  const content = `${pick?.title ?? ''}|${items.map((i) => i.title).join()}`
  useEffect(() => {
    box.current?.querySelector<HTMLElement>('h2, .pick button')?.focus()
  }, [content])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const kind = pick ? PLAN[pick.slug] : undefined
  const { ink } = usePalette()
  useEffect(() => {
    if (kind && plan.current) drawPlan(plan.current, kind, geo, ink)
  }, [kind, geo, ink])

  const consequence = pick && projectBySlug(pick.slug)?.consequence

  return (
    <div ref={box} className="zcard" role="dialog" aria-modal="false" aria-label={pick ? pick.title : `${items.length} projects at this size`}>
      <button type="button" className="x" onClick={onClose} aria-label="Close">&times;</button>
      {!pick ? (
        <>
          <p className="eyebrow">{items.length} projects at about {fmtSize(Math.max(...items.map((i) => i.size)))}</p>
          <ul className="pick">
            {items.map((it) => (
              <li key={it.title}>
                <button type="button" onClick={() => onPick(it)}><span>{it.year}</span> {it.title}</button>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <p className="eyebrow">
            {pick.year}{pick.place ? ` \u00b7 ${pick.place}` : ''}{' \u00b7 '}{pick.model ? `${fmtSize(pick.size)} (measured)` : `\u2248 ${fmtSize(pick.size)}`}
          </p>
          <h2 tabIndex={-1}>{pick.title}</h2>
          {consequence && <p className="says"><Nums>{consequence}</Nums></p>}
          {kind && <canvas ref={plan} className="plan" role="img" aria-label={`Plan of ${pick.title}, from the project model`} style={{ viewTransitionName: `sq-${pick.slug}` }} />}
          <div className="acts">
            <Link className="open" to={`/projects/${pick.slug}`} viewTransition>Open</Link>
            {items.length > 1 && <button type="button" onClick={() => onPick(null)}>Others at this size</button>}
          </div>
        </>
      )}
    </div>
  )
}
