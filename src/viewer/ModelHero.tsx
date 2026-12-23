// Object-page hero for a line model (wireframes proposal 14, confirmed 2026-12-23):
// a poster plus "Load 3D model · size". three.js loads only on click; without WebGL the poster stays
// and the button says why. The poster is the viewer's first frame (scripts/poster-3d.mjs), drawn in
// the ink token through a CSS mask, so one file serves light and dark mode.
import { lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
// Type-only: lines.ts pulls in three.js, which must stay in the lazy chunk.
import type { DecodedLines, LinesHeader } from './lines'
import type { LineModelHandle } from './LineModel'
import './viewer.css'

const LineModel = lazy(() => import('./LineModel'))

interface Props {
  header: LinesHeader
  /** URL of the .bin (base-aware: an imported ?url asset or a BASE_URL path) */
  bin: string
  /** URL of the poster mask */
  poster: string
  /** what the drawing shows, for screen readers: also the poster's accessible name */
  label: string
  caption?: ReactNode
  /** view-transition-name, so the zoom card's square carries over */
  name?: string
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

const kb = (bytes: number) => (bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.round(bytes / 1024)} KB`)

export default function ModelHero({ header, bin, poster, label, caption, name }: Props) {
  const [state, setState] = useState<State>('poster')
  const [lines, setLines] = useState<DecodedLines | null>(null)
  const [webgl] = useState(hasWebGL)
  const model = useRef<LineModelHandle>(null)
  const stage = useRef<HTMLDivElement>(null)
  const status = useRef<HTMLParagraphElement>(null)

  async function load() {
    setState('loading')
    try {
      const [buf, { decodeLines }] = await Promise.all([
        fetch(bin).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer() }),
        import('./lines'),
        import('./LineModel'),
      ])
      setLines(decodeLines(header, buf))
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
    <figure className="model-hero">
      <div className="model-stage" ref={stage} style={{ viewTransitionName: name }}>
        {/* The canvas mounts under the poster (so it measures a real size) and the poster lifts when it is ready. */}
        {lines && (
          <div className="model-canvas" aria-hidden="true">
            <Suspense fallback={null}>
              <LineModel ref={model} header={header} lines={lines} onReady={() => { setState('ready'); status.current?.focus() }} />
            </Suspense>
          </div>
        )}
        {state !== 'ready' && (
          <div className="model-poster" role="img" aria-label={label} style={{ maskImage: `url("${poster}")`, WebkitMaskImage: `url("${poster}")` }} />
        )}
        {state === 'poster' && webgl && (
          <button type="button" className="btn on-stage" onClick={load}>
            Load 3D model &middot; {kb(header.bytes)}
          </button>
        )}
      </div>

      {state === 'poster' && !webgl && (
        <p className="model-note mono">The 3D model needs WebGL, which this browser has turned off or doesn&rsquo;t support. The drawing above is the model&rsquo;s opening view.</p>
      )}
      <p className="model-status mono" role="status" tabIndex={-1} ref={status}>
        {state === 'loading' && `Loading the 3D model (${kb(header.bytes)})\u2026`}
        {state === 'failed' && 'The 3D model didn\u2019t load. The drawing above is its opening view; reload the page to try again.'}
        {state === 'ready' && `3D model loaded: ${label}`}
      </p>

      {state === 'ready' && (
        <div className="model-controls" role="group" aria-label="Move the 3D model">
          <span className="mono hint">Drag to turn, right-drag to pan, pinch or Ctrl + scroll to zoom. Or:</span>
          <button type="button" className="btn" onClick={() => model.current?.orbit(-20, 0)} aria-label="Turn left">&larr;</button>
          <button type="button" className="btn" onClick={() => model.current?.orbit(20, 0)} aria-label="Turn right">&rarr;</button>
          <button type="button" className="btn" onClick={() => model.current?.orbit(0, 10)} aria-label="Look from higher">&uarr;</button>
          <button type="button" className="btn" onClick={() => model.current?.orbit(0, -10)} aria-label="Look from lower">&darr;</button>
          <button type="button" className="btn" onClick={() => model.current?.dolly(0.8)} aria-label="Zoom in">+</button>
          <button type="button" className="btn" onClick={() => model.current?.dolly(1.25)} aria-label="Zoom out">&minus;</button>
          <button type="button" className="btn" onClick={() => model.current?.reset()}>Reset view</button>
        </div>
      )}
      {caption && <figcaption className="caption mono">{caption}</figcaption>}
    </figure>
  )
}
