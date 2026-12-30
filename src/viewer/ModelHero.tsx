// Object-page hero for a line model (wireframes proposal 14, confirmed 2026-12-23):
// a poster plus "Load 3D model · size". three.js loads only on click; without WebGL the poster stays
// and the button says why. The poster is the viewer's first frame (scripts/poster-3d.mjs), drawn in
// the ink token through a CSS mask, so one file serves light and dark mode.
//
// layout="stage" (1.6, Roly chose option B): the Plausible stage. The hero fills its parent (the page
// sizes it to the first screen), the page heading sits over the drawing (`overlay`), and status,
// controls and caption go in a bar along the bottom, as the sketch's panel.
import { lazy, Suspense, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
// Type-only: lines.ts pulls in three.js, which must stay in the lazy chunk.
import type { DecodedLines, LinesHeader } from './lines'
import type { LineModelHandle } from './LineModel'
import type { DecodedSteps, StepsHeader } from './steps'
import './viewer.css'

const LineModel = lazy(() => import('./LineModel'))

interface Props {
  /** a line model, or a step model (4.4): the step viewer draws `step` (0-based) and the page owns which one */
  header: LinesHeader | StepsHeader
  step?: number
  /** replaces the caption: the step panel (SG50) */
  panel?: ReactNode
  /** URL of the .bin (base-aware: an imported ?url asset or a BASE_URL path) */
  bin: string
  /** URL of the poster mask */
  poster: string
  /** what the drawing shows, for screen readers: also the poster's accessible name */
  label: string
  caption?: ReactNode
  /** view-transition-name, so the zoom card's square carries over */
  name?: string
  /** inline: a 16:9 box in the page flow. stage: fill the parent, heading over the drawing. */
  layout?: 'inline' | 'stage'
  /** stage layout: the page heading, drawn over the top left of the model */
  overlay?: ReactNode
}

type State = 'poster' | 'loading' | 'ready' | 'failed'

const hasWebGL = () => {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

const noSubscribe = () => () => {}

const kb = (bytes: number) => (bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`)

// Arrows drawn as icons: IBM Plex Mono has no arrow glyphs, and the fallback showed underscores.
const ARROW = { left: 'M15 6l-6 6 6 6', right: 'M9 6l6 6-6 6', up: 'M6 15l6-6 6 6', down: 'M6 9l6 6 6-6', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', reset: 'M5 12a7 7 0 1 0 2-5M5 4v4h4' }
const Icon = ({ d }: { d: string }) => (
  <svg className="icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path d={d} /></svg>
)

export default function ModelHero({ header, step, panel, bin, poster, label, caption, name, layout = 'inline', overlay }: Props) {
  const [state, setState] = useState<State>('poster')
  const [lines, setLines] = useState<DecodedLines | DecodedSteps | null>(null)
  // null until mounted: the server has no canvas, and the first client render must match the server's HTML.
  const webgl = useSyncExternalStore(noSubscribe, hasWebGL, () => null)
  const model = useRef<LineModelHandle>(null)
  const stage = useRef<HTMLDivElement>(null)
  const status = useRef<HTMLParagraphElement>(null)

  async function load() {
    setState('loading')
    try {
      const [buf, lib] = await Promise.all([
        fetch(bin).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer() }),
        header.format === 'lacunae-steps/1' ? import('./steps') : import('./lines'),
        import('./LineModel'),
      ])
      setLines('decodeSteps' in lib ? lib.decodeSteps(header as StepsHeader, buf) : lib.decodeLines(header as LinesHeader, buf))
    } catch {
      setState('failed')
    }
  }

  // The wheel scrolls the page unless Ctrl or Cmd is held: a model in the flow of a page must not trap scrolling.
  useEffect(() => {
    const el = stage.current
    if (!el || state !== 'ready') return
    const guard = (e: WheelEvent) => { if (!e.ctrlKey && !e.metaKey) e.stopPropagation() }
    el.addEventListener('wheel', guard, { capture: true })
    return () => el.removeEventListener('wheel', guard, { capture: true })
  }, [state])

  return (
    <figure className={`model-hero model-hero--${layout}`}>
      <div className="model-stage" ref={stage} style={{ viewTransitionName: name }}>
        {/* The canvas mounts under the poster (so it measures a real size) and the poster lifts when it is ready. */}
        {lines && (
          <div className="model-canvas" aria-hidden="true">
            <Suspense fallback={null}>
              <LineModel ref={model} header={header} lines={lines} step={step} onReady={() => { setState('ready'); status.current?.focus() }} />
            </Suspense>
          </div>
        )}
        {state !== 'ready' && (
          <div className="model-poster" role="img" aria-label={label} style={{ maskImage: `url("${poster}")`, WebkitMaskImage: `url("${poster}")` }} />
        )}
        {overlay && <div className="stage-head">{overlay}</div>}
        {state === 'poster' && webgl === true && (
          <button type="button" className="btn on-stage" onClick={load}>
            Load 3D model &middot; {kb(header.bytes)}
          </button>
        )}
        {/* On the stage, not in the bar below: the stage must not change size when the model loads,
            or the camera re-frames and the view no longer matches the poster. */}
        {state === 'ready' && (
          <div className="model-controls" role="group" aria-label="Move the 3D model">
            <span className="mono hint">Drag to turn, right-drag to pan, pinch or Ctrl + scroll to zoom.</span>
            <span className="pad">
              <button type="button" className="btn" onClick={() => model.current?.orbit(-20, 0)} aria-label="Turn left"><Icon d={ARROW.left} /></button>
              <button type="button" className="btn" onClick={() => model.current?.orbit(20, 0)} aria-label="Turn right"><Icon d={ARROW.right} /></button>
              <button type="button" className="btn" onClick={() => model.current?.orbit(0, 10)} aria-label="Look from higher"><Icon d={ARROW.up} /></button>
              <button type="button" className="btn" onClick={() => model.current?.orbit(0, -10)} aria-label="Look from lower"><Icon d={ARROW.down} /></button>
              <button type="button" className="btn" onClick={() => model.current?.dolly(0.8)} aria-label="Zoom in"><Icon d={ARROW.plus} /></button>
              <button type="button" className="btn" onClick={() => model.current?.dolly(1.25)} aria-label="Zoom out"><Icon d={ARROW.minus} /></button>
              <button type="button" className="btn reset" onClick={() => model.current?.reset()} aria-label="Reset view"><span className="reset-text" aria-hidden="true">Reset view</span><span className="reset-icon"><Icon d={ARROW.reset} /></span></button>
            </span>
          </div>
        )}
      </div>

      <div className="model-bar">
        {state === 'poster' && webgl === false && (
          <p className="model-note mono">The 3D model needs WebGL, which this browser has turned off or doesn&rsquo;t support. The drawing above is the model&rsquo;s opening view.</p>
        )}
        <p className="model-status mono" role="status" tabIndex={-1} ref={status}>
          {state === 'loading' && `Loading the 3D model (${kb(header.bytes)})\u2026`}
          {state === 'failed' && 'The 3D model didn\u2019t load. The drawing above is its opening view; reload the page to try again.'}
          {state === 'ready' && <span className="sr">3D model loaded: {label}</span>}
        </p>

        {panel}
        {caption && <figcaption className="caption mono">{caption}</figcaption>}
      </div>
    </figure>
  )
}
