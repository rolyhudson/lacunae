import Nums from '../../plausible/src/Nums'
import { fmtNum } from '../../plausible/src/numbers'
import { useMemo, useRef, useState } from 'react'
import { DEFAULTS, LIMITS, PITCH, SEAT_WIDTH, outcome, section, type Outcome, type Params, type Pt, type Tier } from './section'

// A pause this long between edits starts a new comparison: the state before the edit becomes the ghost.
const SETTLE_MS = 1200

interface Control { key: keyof Params; label: string; min: number; max: number; step: number; unit: string; fmt: (v: number) => string; help: string }

const CONTROLS: Control[] = [
  { key: 'C', label: 'C-value', min: 0.04, max: 0.15, step: 0.005, unit: 'm', fmt: (v) => `${Math.round(v * 1000)} mm`, help: 'How far each eye clears the sightline over the head in front.' },
  { key: 'rowWidth', label: 'Row depth', min: 0.7, max: 1.2, step: 0.01, unit: 'm', fmt: (v) => `${v.toFixed(2)} m`, help: 'Tread depth, front of seat to front of seat.' },
  { key: 'rows', label: 'Rows per tier', min: 5, max: 40, step: 1, unit: '', fmt: (v) => `${v}`, help: '' },
  { key: 'tiers', label: 'Tiers', min: 1, max: 3, step: 1, unit: '', fmt: (v) => `${v}`, help: 'Upper tiers overhang 3 m and start 4 m above the tier below.' },
  { key: 'boundDist', label: 'Setback from touchline', min: 2, max: 20, step: 0.5, unit: 'm', fmt: (v) => `${v} m`, help: '' },
]

function readHash(): Params {
  const q = new URLSearchParams(window.location.hash.slice(1))
  const p = { ...DEFAULTS }
  for (const c of CONTROLS) {
    const n = Number(q.get(c.key))
    if (q.has(c.key) && Number.isFinite(n)) p[c.key] = Math.min(c.max, Math.max(c.min, n))
  }
  return p
}

const writeHash = (p: Params) => history.replaceState(null, '', `#${new URLSearchParams(Object.entries(p).map(([k, v]) => [k, String(v)]))}`)

// ---------- Section drawing ----------

function polyline(t: Tier) {
  return t.surf.map((s) => `${s.x.toFixed(2)},${(-s.z).toFixed(2)}`).join(' ')
}

// Runs of consecutive eye points whose row-to-row gradient is over the rake limit.
function steepRuns(tiers: Tier[]): Pt[][] {
  const runs: Pt[][] = []
  for (const t of tiers) {
    let run: Pt[] = []
    for (let i = 1; i < t.eyes.length; i++) {
      const a = t.eyes[i - 1]
      const b = t.eyes[i]
      if ((Math.atan2(b.z - a.z, b.x - a.x) * 180) / Math.PI > LIMITS.rake) run = run.length ? [...run, b] : [a, b]
      else if (run.length) { runs.push(run); run = [] }
    }
    if (run.length) runs.push(run)
  }
  return runs
}

function Section({ now, ghost }: { now: Tier[]; ghost: Tier[] | null }) {
  const all = [...now, ...(ghost ?? [])].flatMap((t) => [...t.surf, ...t.eyes])
  const maxX = Math.max(60, ...all.map((p) => p.x)) + 4
  const maxZ = Math.max(25, ...all.map((p) => p.z)) + 4
  const minX = -14
  const minZ = -3
  const backNow = now.at(-1)!.eyes.at(-1)!
  const steep = steepRuns(now)
  return (
    <svg className="section" viewBox={`${minX} ${-maxZ} ${maxX - minX} ${maxZ - minZ}`} preserveAspectRatio="xMinYMax meet" role="img"
      aria-label={`Stand section. Back row eye ${backNow.z.toFixed(1)} metres above the touchline, ${backNow.x.toFixed(1)} metres back.`}>
      {/* pitch */}
      <line x1={minX} y1={0} x2={0} y2={0} className="pitch" />
      <text x={minX + 0.5} y={1} className="lab">PITCH</text>
      <circle cx={0} cy={0} r={0.25} className="focal" />
      <text x={0.5} y={1} className="lab">focal point (touchline)</text>
      {/* 10 m scale bar */}
      <g transform={`translate(${minX + 1}, ${-maxZ + 3})`}>
        <line x1={0} y1={0} x2={10} y2={0} className="scale" />
        <text x={0} y={-0.5} className="lab">10 m</text>
      </g>
      {ghost?.map((t, i) => <polyline key={`g${i}`} points={polyline(t)} className="ghost" />)}
      {/* sightlines: every fifth row and the back row of each tier */}
      {now.flatMap((t, ti) =>
        t.eyes
          .filter((_, i) => i % 5 === 0 || i === t.eyes.length - 1)
          .map((e, i) => <line key={`s${ti}-${i}`} x1={e.x} y1={-e.z} x2={0} y2={0} className="sight" />),
      )}
      {/* warning: rows steeper than the rake limit get a hot band under the eye line, plus a labelled marker (never colour alone) */}
      {steep.map((run, i) => <polyline key={`w${i}`} points={run.map((e) => `${e.x.toFixed(2)},${(-e.z).toFixed(2)}`).join(' ')} className="over-band" />)}
      {steep.length > 0 && (
        <g className="over-mark" transform={`translate(${steep[0][0].x}, ${-steep[0][0].z})`}>
          <path d="M0,-0.3 L-0.7,-1.55 L0.7,-1.55 Z" className="tri" />
          <text x={-0.9} y={-0.7} textAnchor="end" className="lab warn">over {LIMITS.rake}&deg; rake from here</text>
        </g>
      )}
      {now.map((t, i) => <polyline key={`n${i}`} points={polyline(t)} className="now" />)}
      {now.flatMap((t, ti) => t.eyes.map((e, i) => <circle key={`e${ti}-${i}`} cx={e.x} cy={-e.z} r={0.18} className="eye" />))}
      <text x={backNow.x + 0.6} y={-backNow.z} className="lab strong">back row</text>
    </svg>
  )
}

// ---------- Readouts ----------

interface Row { label: string; value: (o: Outcome) => number; fmt: (v: number) => string; unit: string; more: string; less: string; limit?: number; limitNote?: string }

const ROWS: Row[] = [
  { label: 'Seats per 100 m of stand', value: (o) => o.seats, fmt: (v) => fmtNum(Math.round(v)), unit: '', more: 'more', less: 'fewer' },
  { label: 'Back-row eye height', value: (o) => o.backEyeZ, fmt: (v) => v.toFixed(1), unit: 'm', more: 'higher', less: 'lower' },
  { label: 'Steepest rake', value: (o) => o.maxRake, fmt: (v) => v.toFixed(1), unit: '\u00b0', more: 'steeper', less: 'shallower', limit: LIMITS.rake, limitNote: 'safety limit for seated areas' },
  { label: 'Back row to far corner', value: (o) => o.farCorner, fmt: (v) => v.toFixed(0), unit: 'm', more: 'further', less: 'closer', limit: LIMITS.farCorner, limitNote: 'commonly cited maximum' },
  { label: 'Stand depth', value: (o) => o.depth, fmt: (v) => v.toFixed(1), unit: 'm', more: 'deeper', less: 'shallower' },
]

function Readout({ now, ghost }: { now: Outcome; ghost: Outcome | null }) {
  return (
    <dl className="readout" aria-live="polite">
      {ROWS.map((r) => {
        const v = r.value(now)
        const g = ghost ? r.value(ghost) : null
        const delta = g === null ? 0 : v - g
        const shown = Math.abs(delta) >= 0.05 && r.fmt(Math.abs(delta)) !== r.fmt(0)
        const over = r.limit !== undefined && v > r.limit
        return (
          <div key={r.label} className={over ? 'over' : ''}>
            <dt>{r.label}</dt>
            <dd>
              <span className="big"><Nums>{r.fmt(v)}</Nums><small>{r.unit}</small></span>
              {shown && (
                <span className="delta">
                  {delta > 0 ? '+' : '\u2212'}<Nums>{r.fmt(Math.abs(delta))}</Nums>{r.unit} {delta > 0 ? r.more : r.less}
                </span>
              )}
              {over && <span className="warn"><span aria-hidden="true">&#9650;</span> Over limit</span>}
              {r.limit !== undefined && (
                <span className="limit">
                  {over
                    ? <>{r.fmt(v - r.limit)}{r.unit} over the {r.limit}{r.unit} {r.limitNote}</>
                    : `Limit ${r.limit}${r.unit}: ${r.limitNote}`}
                </span>
              )}
            </dd>
          </div>
        )
      })}
    </dl>
  )
}

export default function App() {
  const [p, setP] = useState<Params>(readHash)
  const [base, setBase] = useState<Params | null>(null)
  const last = useRef(0)

  const set = (key: keyof Params, v: number) => {
    const t = performance.now()
    if (t - last.current > SETTLE_MS) setBase(p) // the state before this burst of edits
    last.current = t
    const next = { ...p, [key]: v }
    setP(next)
    writeHash(next)
  }

  const now = useMemo(() => section(p), [p])
  const ghost = useMemo(() => (base ? section(base) : null), [base])
  const oNow = outcome(p, now)
  const oGhost = base && ghost ? outcome(base, ghost) : null

  return (
    <div className="stretch">
      <header className="mast">
        <span className="wordmark">LACUNAE</span>
        <span className="tag">Stretch sketch: live consequence</span>
      </header>

      <section className="intro">
        <p className="eyebrow">Seating Bowl Generator &middot; 2012 &middot; the same logic, running here</p>
        <h1 className="display">Ask for a better view, and the stand climbs</h1>
        <p className="lede">Every row must see over the head in front. Change how much, and watch what it costs in height, steepness and distance.</p>
      </section>

      <div className="work">
        <form className="controls" onSubmit={(e) => e.preventDefault()} aria-label="Decisions">
          {CONTROLS.map((c) => (
            <label key={c.key}>
              <span className="cl">{c.label} <b><Nums>{c.fmt(p[c.key])}</Nums></b></span>
              <input type="range" min={c.min} max={c.max} step={c.step} value={p[c.key]} onChange={(e) => set(c.key, Number(e.target.value))} />
              {c.help && <span className="help">{c.help}</span>}
            </label>
          ))}
          <button type="button" onClick={() => { setBase(p); setP(DEFAULTS); writeHash(DEFAULTS) }}>Back to 2012 defaults</button>
        </form>

        <div className="figure">
          <Section now={now} ghost={ghost} />
          <p className="legend">
            <span className="k now">&#9473;</span> this decision &nbsp;
            {base && <><span className="k ghost">&#9476;</span> before your last change &nbsp;</>}
            <span className="k sight">&#9472;</span> sightlines, every fifth row
          </p>
        </div>

        <Readout now={oNow} ghost={oGhost} />
      </div>

      <p className="fine">
        Stretch sketch. Section maths ported from the legacy generator (bowlFns.js), super-riser left out. Pitch {PITCH.width} &times; {PITCH.length} m and
        fixed upper-tier offsets are the generator&rsquo;s defaults; seat width {SEAT_WIDTH} m. Limits are reference marks, not a compliance check.
      </p>
    </div>
  )
}
