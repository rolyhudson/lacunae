import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { BANDS, ENTRIES, fmtSize, sizeLabel, type BandId, type WfProject } from './data'
import { Box, Note, Shell } from './ui'

// Home wireframe: layout of the zoom page, not the zoom itself (that is sketches/unreasonable).
// The stage is a static stand-in: squares at true relative size for one frame, switched by the scale jumps.
// It tests the 375 px fixes from round 2 (labels that fit, jumps out of the drawing) and the handoff.

const FRAME: Record<BandId, number> = { component: 3, room: 22, building: 260, site: 3500, territory: 2_400_000 }
const LABEL_PX = 6.6 // mono label: average glyph width at --t-xs, for the fit test

interface Sq { size: number; items: WfProject[]; measured: boolean }

function squaresIn(frame: number): Sq[] {
  const inView = ENTRIES.filter((e) => e.size <= frame * 0.98 && e.size >= frame / 60)
  const groups = new Map<number, WfProject[]>()
  for (const e of inView) groups.set(e.size, [...(groups.get(e.size) ?? []), e])
  return [...groups].sort((a, b) => b[0] - a[0]).map(([size, items]) => ({ size, items, measured: items.every((i) => i.measured) }))
}

const sqLabel = (s: Sq) => s.items.map((i) => i.title).join(' + ')

/** Label rule (fixes the round 2 overrun at 375 px): a square gets its name only when the name fits inside it
    and clears the next square in; otherwise a number keyed to the In view list. Squares too close to tell apart
    share one marker ("6-8"), so markers never overprint. */
function place(sqs: Sq[], px: (m: number) => number, w: number) {
  const out = sqs.map((s, n) => {
    const d = px(s.size)
    return { n, d, x: (w - d) / 2, text: '', label: false }
  })
  let run: typeof out = []
  const flush = () => {
    if (!run.length) return
    run[0].text = run.length === 1 ? `${run[0].n + 1}` : `${run[0].n + 1}\u2013${run[run.length - 1].n + 1}`
    run = []
  }
  out.forEach((m, i) => {
    const gap = (out[i + 1]?.x ?? w) - m.x // room before the next square in: its label or marker needs ~30 px
    const name = sqLabel(sqs[m.n])
    if (m.d > name.length * LABEL_PX + 12 && gap > 32) { flush(); m.text = name; m.label = true; return }
    if (run.length && m.x - run[0].x < 22) { run.push(m); return }
    flush()
    run = [m]
  })
  flush()
  return out
}

export default function Home() {
  const [band, setBand] = useState<BandId>('building')
  // ?open=<slug> opens a card on load, for review screenshots
  const [pick, setPick] = useState<WfProject | null>(() => ENTRIES.find((e) => e.slug === new URLSearchParams(location.search).get('open')) ?? null)
  const stage = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(600)
  useLayoutEffect(() => {
    const el = stage.current!
    const ro = new ResizeObserver(() => setW(el.clientWidth))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setPick(null) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const frame = FRAME[band]
  const sqs = squaresIn(frame)
  const marks = place(sqs, (m: number) => (m / frame) * w, w)

  return (
    <Shell home>
      <div className="home">
        <section className="statement">
          <h1>Software that shows architects and engineers what a design decision does, from a fa&ccedil;ade panel to a country&rsquo;s climate.</h1>
          <p className="mono">Lacunae, 2006&ndash;2019 &middot; software architecture, systems engineering and computational design for architecture, engineering and construction</p>
          <Note>Statement as approved (round 2f). The second line hides under 700 px, as in the sketch. The header is the site header (skip link, wordmark, four links), the same on every page.</Note>
        </section>

        <div className="hud" aria-live="polite">
          <p className="eyebrow">Frame</p>
          <p className="frame">{fmtSize(frame)}</p>
          <p className="eyebrow">across &middot; {BANDS.find((b) => b.id === band)!.name}</p>
        </div>

        <div className="stage" ref={stage}>
          <svg width={w} height={w} aria-hidden="true">
            {marks.map((m) => (
              <g key={m.n} className="sq" onClick={() => setPick(sqs[m.n].items[0])}>
                <rect x={m.x} y={m.x} width={m.d} height={m.d} className={sqs[m.n].measured ? 'm' : 'e'} />
                {m.text && <text x={m.x + (m.label ? 5 : 2)} y={m.label ? m.x + 14 : m.x - 4} className={m.label ? '' : 'num'}>{m.text}</text>}
              </g>
            ))}
          </svg>
          <Note>At 375 px a label is drawn only when it fits inside its square; otherwise the square gets a number keyed to the &ldquo;In view&rdquo; list. That fixes the round 2 overrun. Jumps leave the drawing at every width.</Note>
        </div>

        <section className="inview" aria-label="In view">
          <h2 className="eyebrow">In view</h2>
          <ol>
            {sqs.map((s, n) => (
              <li key={s.size}>
                {s.items.map((it) => (
                  <button key={it.title} type="button" className="link" onClick={() => setPick(it)}>
                    <span className="mono n">{n + 1}</span> {it.title} <span className="mono grey">{sizeLabel(it)}</span>
                  </button>
                ))}
              </li>
            ))}
          </ol>
          <Note>Visible legend at every width and the text equivalent of the canvas in one, so the sr-only list in the sketch goes away. Each entry opens the same card as clicking the square.</Note>
        </section>

        <nav className="jumps" aria-label="Jump to scale">
          {BANDS.map((b) => (
            <button key={b.id} type="button" aria-current={b.id === band ? 'true' : undefined} onClick={() => { setBand(b.id); setPick(null) }}>
              {b.name}
            </button>
          ))}
        </nav>

        <div className="strip">
          <Box label="Time strip, 2006–2019 (as in the sketch)" ratio="auto" style={{ height: '3rem' }} />
          <p className="mono grey small">Index of every project, without the zoom: <Link to="/projects">Projects</Link></p>
        </div>

        {pick && (
          <div className="card" role="dialog" aria-labelledby="card-h">
            <p className="eyebrow">{BANDS.find((b) => b.id === pick.band)!.name} &middot; {pick.year} &middot; {pick.place}</p>
            <h2 id="card-h">{pick.heading}</h2>
            <Box label="plan, from the model" ratio="1 / 1" name={`sq-${pick.slug}`} style={{ maxWidth: '10rem' }} />
            <p className="mono small">{sizeLabel(pick)}</p>
            <p className="actions">
              <Link className="btn" to={`/projects/${pick.slug}`} viewTransition>Open {pick.title}</Link>
              <button type="button" className="link" onClick={() => setPick(null)}>Close</button>
            </p>
            <Note>Handoff (decided 2026-12-23): &ldquo;Open&rdquo; is a real link to /projects/{pick.slug}. The plan box carries over as the page&rsquo;s hero via a view transition; with reduced motion, or where unsupported, it is a plain cut. Desktop: panel at the right. Under 700 px: a bottom sheet.</Note>
          </div>
        )}
      </div>
    </Shell>
  )
}
