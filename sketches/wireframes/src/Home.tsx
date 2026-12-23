import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { BANDS, ENTRIES, fmtSize, sizeLabel, type BandId, type WfProject } from './data'
import { Box, Note, Shell, SketchMenu } from './ui'

// Home wireframe: the Unreasonable layout (sketches/unreasonable is the design; the zoom is not rebuilt here).
// No site menu and no project list on the landing: the zoom holds the centre. The stage is a static stand-in,
// squares at true relative size for one frame, switched by the scale jumps, to test the 375 px label rule
// and the handoff.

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

/** Label rule (fixes the round 2 overrun at 375 px): a square is named only when the name fits inside it and
    clears the next square in. Otherwise it has no label; clicking or tapping it still opens the card, and the
    time strip is the keyboard path to every project. */
function place(sqs: Sq[], px: (m: number) => number, w: number, h: number) {
  const out = sqs.map((s) => { const d = px(s.size); return { s, d, x: (w - d) / 2, y: (h - d) / 2, label: '' } })
  out.forEach((m, i) => {
    const gap = (out[i + 1]?.x ?? w) - m.x // room before the next square in
    const name = sqLabel(m.s)
    if (m.d > name.length * LABEL_PX + 12 && gap > 18) m.label = name
  })
  return out
}

export default function Home() {
  const [band, setBand] = useState<BandId>('building')
  // ?open=<slug> opens a card on load, for review screenshots
  const [pick, setPick] = useState<WfProject | null>(() => ENTRIES.find((e) => e.slug === new URLSearchParams(location.search).get('open')) ?? null)
  const stage = useRef<HTMLDivElement>(null)
  const [[w, h], setSize] = useState([600, 600])
  useLayoutEffect(() => {
    const el = stage.current!
    const ro = new ResizeObserver(() => setSize([el.clientWidth, el.clientHeight]))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setPick(null) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const frame = FRAME[band]
  const side = Math.min(w, h) // the frame: a square centred in the stage, as the sketch's canvas
  const marks = place(squaresIn(frame), (m: number) => (m / frame) * side, w, h)

  return (
    <Shell home>
      <div className="landing">
        <header className="mast">
          <Link to="/" className="wordmark">Lacunae</Link>
          <SketchMenu />
        </header>
        <section className="statement">
          <h1>Software that shows architects and engineers what a design decision does, from a fa&ccedil;ade panel to a country&rsquo;s climate.</h1>
          <p className="second">Lacunae, 2006&ndash;2019 &middot; software architecture, systems engineering and computational design for architecture, engineering and construction</p>
          <p className="index-link">Index of every project, without the zoom: <Link to="/projects">Projects</Link></p>
        </section>

        <div className="mid">
          <div className="hud" aria-live="polite">
            <p className="eyebrow">Frame</p>
            <p className="frame">{fmtSize(frame)}</p>
            <p className="eyebrow">across &middot; {BANDS.find((b) => b.id === band)!.name}</p>
            <p className="hint">Scroll down to zoom out, up to zoom in. Every square is a project at its real size.</p>
          </div>
          <div className="stage" ref={stage}>
            <svg width={w} height={h} aria-hidden="true">
              <rect x={(w - side) / 2} y={(h - side) / 2} width={side} height={side} className="frame-edge" />
              {marks.map((m) => (
                <g key={m.s.size} className="sq" onClick={() => setPick(m.s.items[0])}>
                  <rect x={m.x} y={m.y} width={m.d} height={m.d} className={m.s.measured ? 'm' : 'e'} />
                  {m.label && <text x={m.x + 5} y={m.y + 14}>{m.label}</text>}
                </g>
              ))}
            </svg>
          </div>
          <nav className="jumps" aria-label="Jump to scale">
            {BANDS.map((b) => (
              <button key={b.id} type="button" aria-current={b.id === band ? 'true' : undefined} onClick={() => { setBand(b.id); setPick(null) }}>
                {b.name}
              </button>
            ))}
          </nav>
        </div>

        <div className="strip">
          <Box label="Time strip, 2006–2019 (as in the sketch)" ratio="auto" style={{ height: '3rem' }} />
        </div>
      </div>

      <div className="page landing-notes">
        <Note>Landing = the Unreasonable sketch: its type sizes, the scroll hint, frames centred in the viewport, one screen high (in the real page, scrolling drives the zoom). No footer here: scrolling never reaches one.</Note>
        <Note>Menu: the sketch label &ldquo;Unreasonable sketch: one continuous zoom&rdquo; stays as a process memory and drops down Projects, Publications, Other work, About. Opens on hover, and is also a button (click, tap, Enter); Esc closes. The caret says it opens. Inner pages keep the wordmark + Projects header and the small footer.</Note>
        <Note>The index link stays under the statement at every width (the second line hides under 700 px), so keyboard, screen-reader and no-WebGL visitors always have a way in without the menu.</Note>
        <Note>Stand-in for the zoom, not the zoom. Label rule for 375 px: a square is named only when the name fits inside it and clears the next square; otherwise it is unlabelled and a tap opens its card. Desktop: readout left and jumps right, over the drawing as in the sketch. Under 700 px the jumps leave the drawing for a row beneath it.</Note>
      </div>

        {pick && (
          <div className="card" role="dialog" aria-labelledby="card-h">
            <p className="eyebrow">{BANDS.find((b) => b.id === pick.band)!.name} &middot; {pick.year} &middot; {pick.place}</p>
            <h2 id="card-h">{pick.title}</h2>
            <Box label="plan, from the model" ratio="1 / 1" name={`sq-${pick.slug}`} style={{ maxWidth: '10rem' }} />
            <p className="mono small">{sizeLabel(pick)}</p>
            <p className="actions">
              <Link className="btn" to={`/projects/${pick.slug}`} viewTransition>Open {pick.page}</Link>
              <button type="button" className="link" onClick={() => setPick(null)}>Close</button>
            </p>
            <Note>Handoff (decided 2026-12-23): &ldquo;Open&rdquo; is a real link to /projects/{pick.slug}. The plan box carries over as the page&rsquo;s hero via a view transition; with reduced motion, or where unsupported, it is a plain cut. As the sketch: docked bottom left, above the time strip; full width under 700 px.</Note>
          </div>
        )}
    </Shell>
  )
}
