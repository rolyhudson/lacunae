// The home zoom (3.7): one continuous scroll-driven zoom from 20 cm to 3000 km, every project a square at
// its real size. Ported from sketches/unreasonable (approved 2026-12-29), with the 1.5 wireframe layout
// (frame readout left and scale jumps right over the drawing; under 700 px the jumps drop to one row beneath).
// Everything here that touches the window runs in an effect, so the prerendered HTML is the readout, the
// jumps, the time strip and the text list, and the canvas arrives after hydration.
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react'
import { useNavigationType } from 'react-router'
import { BANDS, type BandId } from '../content/bands'
import { usePalette } from '../design/tokens'
import Card from './Card'
import { draw, hitTest, type Geo, type Hit } from './draw'
import { BAND_FRAME, ITEMS, LANDING, STRIP, YEARS, fmtSize, frameFor, groupItems, bandFor, logToProgress, presence, progressToLog, scaleType, stripLabel, type Item } from './model'
import './zoom.css'

const dataUrl = (p: string) => `${import.meta.env.BASE_URL}data/zoom/${p}`
const f32 = (p: string) => fetch(dataUrl(p)).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status))).then((b) => new Float32Array(b))

// The frame the visitor left in a client-side navigation, so Back returns to it. Module state, not storage:
// a reload or a fresh visit starts empty and lands on Building (the sketch's reload rule).
let leftAt: number | null = null

export default function Zoom() {
  const arrivedBy = useRef(useNavigationType()) // read once, on arrival: later navigations must not re-run the scroll setup
  const frameNow = useRef(LANDING)
  const stage = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const [geo, setGeo] = useState<Geo>({ bowl: null, sg50: null })
  const [frameM, setFrameM] = useState(LANDING) // the server and the first client render agree; effects take it from there
  const [size, setSize] = useState<[number, number]>([0, 0])
  const [missing, setMissing] = useState(false)
  const [fontsReady, setFontsReady] = useState(false)
  const [landed, setLanded] = useState(LANDING)
  const palette = usePalette() // redraws when light/dark flips
  const [hi, setHi] = useState<number | null>(null) // index into STRIP: hovered or focused tick
  const [cursor, setCursor] = useState(0) // roving tab stop within the strip
  const ticks = useRef<(HTMLButtonElement | null)[]>([])
  const hits = useRef<Hit[]>([])
  const [card, setCard] = useState<{ group: number; item: Item | null } | null>(null)
  const opener = useRef<HTMLElement | null>(null) // focus returns here when the card closes

  useEffect(() => {
    // Canvas text doesn't trigger a web-font load: ask for both faces, then redraw.
    Promise.all([document.fonts.load('800 15px "Archivo Variable"'), document.fonts.load('700 13px "IBM Plex Mono"')]).then(() => setFontsReady(true), () => setFontsReady(true))
  }, [])

  // Scroll drives the zoom. Review mode: #w=260&still fixes the frame and ignores scroll (headless screenshots can't scroll).
  useEffect(() => {
    const q = new URLSearchParams(window.location.hash.slice(1))
    const w = Number(q.get('w')) || 0
    if (q.has('still') && w > 0) {
      setFrameM(w)
      setLanded(w)
      return
    }
    const max = () => document.documentElement.scrollHeight - window.innerHeight
    const onScroll = () => {
      const p = max() > 0 ? Math.min(1, Math.max(0, window.scrollY / max())) : 0
      frameNow.current = 10 ** progressToLog(p)
      setFrameM(frameNow.current)
    }
    // Land on the Building preset (densest scale, real geometry) unless #w= asks for another frame, or Back
    // returns from a project page (then the frame the visitor left).
    const back = arrivedBy.current === 'POP' ? leftAt : null
    leftAt = null
    const start = w || back || LANDING
    window.scrollTo({ top: logToProgress(Math.log10(start)) * max(), behavior: 'instant' })
    setLanded(start)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      leftAt = frameNow.current
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])
  const moved = Math.abs(Math.log10(frameM / landed)) > 0.25

  // The drawing's box changes with the window and with the mobile layout.
  useEffect(() => {
    const el = stage.current!
    const ro = new ResizeObserver(() => setSize([el.clientWidth, el.clientHeight]))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Real geometry: bowl mesh vertices (plan = x, y) and SG50 step 4 linework (plan = x, z).
  useEffect(() => {
    Promise.all([f32('bowl.pos.bin'), f32('sg50-step-04.pos.bin')]).then(([bowl, sg50]) => setGeo({ bowl, sg50 }), () => setMissing(true))
  }, [])

  useEffect(() => {
    const c = canvas.current
    if (!c || !palette.ink || !size[0]) return
    const dpr = window.devicePixelRatio || 1
    const [w, h] = size
    if (c.width !== w * dpr || c.height !== h * dpr) {
      c.width = w * dpr
      c.height = h * dpr
    }
    const ctx = c.getContext('2d')!
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const lit = card ? card.group : hi === null ? null : STRIP[hi].it.group // open card wins over hover
    hits.current = draw(ctx, w, h, frameM, geo, palette, lit)
  }, [frameM, geo, hi, card, fontsReady, palette, size])

  const openCard = (group: number, item: Item | null, from: HTMLElement | null) => {
    if (!card) opener.current = from
    const all = groupItems(group)
    setCard({ group, item: item ?? (all.length === 1 ? all[0] : null) })
  }
  const closeCard = () => {
    setCard(null)
    opener.current?.focus()
  }
  const at = (e: MouseEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    return hitTest(hits.current, e.clientX - r.left, e.clientY - r.top)
  }

  const band = bandFor(frameM)
  const visible = ITEMS.filter((i) => presence(i.size, frameM) > 0.6)

  const flyTo = (frame: number) => {
    const p = logToProgress(Math.log10(frame))
    const max = document.documentElement.scrollHeight - window.innerHeight
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: p * max, behavior: reduce ? 'auto' : 'smooth' })
  }
  const jump = (b: BandId) => flyTo(BAND_FRAME[b])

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
      <div className="mid">
        <div className="hud" aria-live="polite">
          <p className="eyebrow">Frame</p>
          <p className="frame" style={scaleType(frameM)}>{fmtSize(frameM)}</p>
          <p className="eyebrow">across &middot; {BANDS.find((b) => b.id === band)!.name}</p>
          {!moved && <p className="hint">Scroll down to zoom out, up to zoom in. Every square is a project at its real size.</p>}
          {missing && <p className="hint">The model drawings did not load.</p>}
        </div>

        {/* Pointer path to the cards; the keyboard path is the time strip (Enter opens the same card). */}
        <div className="stage" ref={stage}>
          <canvas
            ref={canvas}
            aria-hidden="true"
            onClick={(e) => {
              const t = at(e)
              if (t) openCard(t.group, t.item, null)
              else if (card) closeCard()
            }}
            onMouseMove={(e) => {
              e.currentTarget.style.cursor = at(e) ? 'pointer' : ''
            }}
          />
        </div>

        <nav className="jumps" aria-label="Jump to scale">
          {BANDS.map((b) => (
            <button key={b.id} type="button" onClick={() => jump(b.id)} aria-current={b.id === band ? 'true' : undefined}>
              {b.name}
            </button>
          ))}
        </nav>
      </div>

      <div className="strip">
        <div className="time" role="group" aria-label="Projects by year, 2006 to 2019. Arrow keys move, Enter zooms to the project." onKeyDown={onStripKey} onMouseLeave={() => setHi(null)}>
          {STRIP.map(({ it, x }, i) => (
            <button
              key={it.title}
              ref={(el) => {
                ticks.current[i] = el
              }}
              type="button"
              tabIndex={i === cursor ? 0 : -1}
              className={['tick', visible.includes(it) && 'on', hi === i && 'hi'].filter(Boolean).join(' ')}
              style={{ left: `${x}%` }}
              aria-label={stripLabel(it)}
              onMouseEnter={() => setHi(i)}
              onFocus={() => {
                setHi(i)
                setCursor(i)
              }}
              onBlur={() => setHi(null)}
              onClick={(e) => {
                flyTo(frameFor(it))
                openCard(it.group, it, e.currentTarget)
              }}
            />
          ))}
          {hi !== null && (
            <span className="tip" aria-hidden="true" style={{ left: `${Math.min(80, Math.max(0, STRIP[hi].x - 10))}%` }}>
              {stripLabel(STRIP[hi].it)}
            </span>
          )}
          {[2006, 2010, 2014, 2018].map((y) => (
            <span key={y} className="yr" style={{ left: `${((y - YEARS[0]) / (YEARS[1] - YEARS[0])) * 100}%` }}>
              {y}
            </span>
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

      {/* Text equivalent of the canvas, and the no-canvas fallback: every project, as links. */}
      <section className="sr">
        <h2>Lacunae work, from smallest to largest</h2>
        <p>Now showing a frame {fmtSize(frameM)} across. In view: {visible.map((v) => v.title).join(', ') || 'nothing at this size'}.</p>
        <ol>
          {ITEMS.map((i) => (
            <li key={i.title}>
              {i.title}, {i.year}, {i.model ? '' : 'about '}{fmtSize(i.size)}{i.model ? ' (measured from the model)' : ''}
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
