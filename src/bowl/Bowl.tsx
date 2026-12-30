// Seating Bowl Generator page widget (4.5a): the Stretch sketch carried over as designed (controls left,
// section drawing centre, readouts right, opening on the warning), plus the one-sentence change above it
// (review B4). The section maths is a port of the legacy generator (bowlFns.js, 2012): `section.ts`.
//
// SSR-safe: it renders the 2012 defaults on the server and on first hydration, then reads a shared state
// from the hash (#C=0.12&tiers=3) after mount, so a link reproduces a decision.
import { useEffect, useMemo, useRef, useState } from 'react'
import Nums from '../design/Nums'
import { fmtNum } from '../design/numbers'
import { DEFAULTS, LIMITS, PITCH, SEAT_WIDTH, outcome, section, type Outcome, type Params, type Pt, type Tier } from './section'
import './bowl.css'

// A pause this long between edits starts a new comparison: the state before the edit becomes the ghost.
const SETTLE_MS = 1200

interface Control { key: keyof Params; label: string; min: number; max: number; step: number; fmt: (v: number) => string; help: string; main?: boolean }

const CONTROLS: Control[] = [
  { key: 'C', label: 'C-value', min: 0.04, max: 0.15, step: 0.005, fmt: (v) => `${Math.round(v * 1000)} mm`, help: 'How far each eye clears the sightline over the head in front.', main: true },
  { key: 'rowWidth', label: 'Row depth', min: 0.7, max: 1.2, step: 0.01, fmt: (v) => `${v.toFixed(2)} m`, help: 'Tread depth, front of seat to front of seat.' },
  { key: 'rows', label: 'Rows per tier', min: 5, max: 40, step: 1, fmt: (v) => `${v}`, help: '' },
  { key: 'tiers', label: 'Tiers', min: 1, max: 3, step: 1, fmt: (v) => `${v}`, help: 'Upper tiers overhang 3 m and start 4 m above the tier below.' },
  { key: 'boundDist', label: 'Setback from touchline', min: 2, max: 20, step: 0.5, fmt: (v) => `${v} m`, help: '' },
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
const writeHash = (p: Params) => {
  const changed = CONTROLS.filter((c) => p[c.key] !== DEFAULTS[c.key]).map((c) => [c.key, String(p[c.key])])
  history.replaceState(history.state, '', changed.length ? `#${new URLSearchParams(changed)}` : window.location.pathname + window.location.search)
}

// ---------- Section drawing ----------

const polyline = (t: Tier) => t.surf.map((s) => `${s.x.toFixed(2)},${(-s.z).toFixed(2)}`).join(' ')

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
    <svg className="bowl-section" viewBox={`${minX} ${-maxZ} ${maxX - minX} ${maxZ - minZ}`} preserveAspectRatio="xMinYMax meet" role="img"
      aria-label={`Stand section. Back row eye ${backNow.z.toFixed(1)} metres above the touchline, ${backNow.x.toFixed(1)} metres back.`}>
      <line x1={minX} y1={0} x2={0} y2={0} className="pitch" />
      <text x={minX + 0.5} y={1} className="lab">PITCH</text>
      <circle cx={0} cy={0} r={0.25} className="focal" />
      <text x={0.5} y={1} className="lab">focal point (touchline)</text>
      <g transform={`translate(${minX + 1}, ${-maxZ + 3})`}>
        <line x1={0} y1={0} x2={10} y2={0} className="scale" />
        <text x={0} y={-0.5} className="lab">10 m</text>
      </g>
      {ghost?.map((t, i) => <polyline key={`g${i}`} points={polyline(t)} className="ghost" />)}
      {/* sightlines: every fifth row and the back row of each tier */}
      {now.flatMap((t, ti) =>
        t.eyes.filter((_, i) => i % 5 === 0 || i === t.eyes.length - 1).map((e, i) => <line key={`s${ti}-${i}`} x1={e.x} y1={-e.z} x2={0} y2={0} className="sight" />),
      )}
      {/* warning: rows steeper than the rake limit get a hot band under the eye line plus a labelled marker (never colour alone) */}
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

interface Row { label: string; short: string; value: (o: Outcome) => number; fmt: (v: number) => string; unit: string; more: string; less: string; limit?: number; limitNote?: string }

const ROWS: Row[] = [
  { label: 'Seats per 100 m of stand', short: 'seats per 100 m', value: (o) => o.seats, fmt: (v) => fmtNum(Math.round(v)), unit: '', more: 'more', less: 'fewer' },
  { label: 'Back-row eye height', short: 'the back row', value: (o) => o.backEyeZ, fmt: (v) => v.toFixed(1), unit: 'm', more: 'higher', less: 'lower' },
  { label: 'Steepest rake', short: 'the rake', value: (o) => o.maxRake, fmt: (v) => v.toFixed(1), unit: '\u00b0', more: 'steeper', less: 'shallower', limit: LIMITS.rake, limitNote: 'safety limit for seated areas' },
  { label: 'Back row to far corner', short: 'the far corner', value: (o) => o.farCorner, fmt: (v) => v.toFixed(0), unit: 'm', more: 'further', less: 'closer', limit: LIMITS.farCorner, limitNote: 'commonly cited maximum' },
  { label: 'Stand depth', short: 'the stand', value: (o) => o.depth, fmt: (v) => v.toFixed(1), unit: 'm', more: 'deeper', less: 'shallower' },
]

const moved = (r: Row, now: Outcome, was: Outcome) => {
  const d = r.value(now) - r.value(was)
  return Math.abs(d) >= 0.05 && r.fmt(Math.abs(d)) !== r.fmt(0) ? d : 0
}

function Readout({ now, ghost }: { now: Outcome; ghost: Outcome | null }) {
  return (
    <dl className="readout">
      {ROWS.map((r) => {
        const v = r.value(now)
        const delta = ghost ? moved(r, now, ghost) : 0
        const over = r.limit !== undefined && v > r.limit
        return (
          <div key={r.label} className={over ? 'over' : ''}>
            <dt className="eyebrow">{r.label}</dt>
            <dd>
              {over && <span className="warn"><span aria-hidden="true">&#9650;</span> Over limit</span>}
              <span className="big"><Nums>{r.fmt(v)}</Nums><small>{r.unit}</small></span>
              {delta !== 0 && (
                <span className="delta">
                  {delta > 0 ? '+' : '\u2212'}<Nums>{r.fmt(Math.abs(delta))}</Nums>{r.unit} {delta > 0 ? r.more : r.less}
                </span>
              )}
              {r.limit !== undefined && (
                <span className="limit">
                  {over ? <>{r.fmt(v - r.limit)}{r.unit} over the {r.limit}{r.unit} {r.limitNote}</> : `Limit ${r.limit}${r.unit}: ${r.limitNote}`}
                </span>
              )}
            </dd>
          </div>
        )
      })}
    </dl>
  )
}

/** The change in one sentence (review B4): what was moved, then what it cost. Built from the numbers, never typed. */
function sentence(p: Params, base: Params | null, now: Outcome, was: Outcome | null): string {
  const limit = LIMITS.rake
  if (!base || !was) {
    const differs = CONTROLS.filter((c) => p[c.key] !== DEFAULTS[c.key]).map((c) => `${c.label.toLowerCase()} ${c.fmt(p[c.key])}`)
    if (differs.length) return `Opened from a link: ${differs.join(', ')} (2012 defaults elsewhere). Move a slider to compare.`
    return now.maxRake > limit
      ? `The 2012 defaults give a ${now.maxRake.toFixed(1)}\u00b0 rake, ${(now.maxRake - limit).toFixed(1)}\u00b0 over the ${limit}\u00b0 safety limit. Move a slider to see what it costs.`
      : `Move a slider to see what it costs.`
  }
  const set = CONTROLS.filter((c) => p[c.key] !== base[c.key]).map((c) => `${c.label.toLowerCase()} ${c.fmt(base[c.key])} \u2192 ${c.fmt(p[c.key])}`)
  const effects = ROWS.flatMap((r) => {
    const d = moved(r, now, was)
    if (!d) return []
    if (r.short === 'seats per 100 m') return [`${r.fmt(Math.abs(d))} ${d > 0 ? r.more : r.less} seats per 100 m`]
    return [`${r.short} ${r.fmt(Math.abs(d))}${r.unit ? (r.unit === '\u00b0' ? r.unit : ` ${r.unit}`) : ''} ${d > 0 ? r.more : r.less}`]
  })
  const was34 = was.maxRake > limit
  const is34 = now.maxRake > limit
  const flag = is34 && !was34 ? `now over the ${limit}\u00b0 rake limit` : !is34 && was34 ? `back inside the ${limit}\u00b0 rake limit` : ''
  if (!set.length) return 'Back at the 2012 defaults.' + (effects.length ? ` Compared with before: ${effects.join(', ')}.` : '')
  return [`${set.join(', ')}:`, effects.length ? effects.join(', ') : 'no change in the readouts', flag].filter(Boolean).join(' ') + '.'
}

export default function Bowl() {
  const [p, setP] = useState<Params>(DEFAULTS)
  const [base, setBase] = useState<Params | null>(null)
  const last = useRef(0)

  // A shared link: apply it after mount, so the server HTML and the first client render agree.
  useEffect(() => {
    const fromLink = readHash()
    if (CONTROLS.some((c) => fromLink[c.key] !== DEFAULTS[c.key])) setP(fromLink)
  }, [])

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
    <section className="bowl" aria-label="Seating bowl section: try it">
      <p className="delta-line" aria-live="polite">
        <span className="bar" aria-hidden="true" />
        <span className="mono"><Nums>{sentence(p, base, oNow, oGhost)}</Nums></span>
      </p>

      <div className="work">
        <form className="controls bowl-controls" onSubmit={(e) => e.preventDefault()} aria-label="Decisions">
          {CONTROLS.map((c) => (
            <label key={c.key} className={c.main ? 'lever main' : 'lever'}>
              <span className="cl">{c.label} <b><Nums>{c.fmt(p[c.key])}</Nums></b></span>
              <input type="range" min={c.min} max={c.max} step={c.step} value={p[c.key]} onChange={(e) => set(c.key, Number(e.target.value))} />
              {c.help && <span className="help">{c.help}</span>}
            </label>
          ))}
          <button type="button" className="btn" onClick={() => { setBase(p); setP(DEFAULTS); writeHash(DEFAULTS) }}>Back to 2012 defaults</button>
        </form>

        <div className="figure">
          <Section now={now} ghost={ghost} />
          <p className="legend mono">
            <span className="k now">&#9473;</span> this decision &nbsp;
            {base && <><span className="k ghost">&#9476;</span> before your last change &nbsp;</>}
            <span className="k sight">&#9472;</span> sightlines, every fifth row
          </p>
        </div>

        <Readout now={oNow} ghost={oGhost} />
      </div>

      <p className="fine mono">
        Section maths ported from the 2012 generator, super-riser left out. Pitch {PITCH.width} &times; {PITCH.length} m and fixed upper-tier offsets are the generator&rsquo;s defaults; seat width {SEAT_WIDTH} m. Limits are reference marks, not a compliance check.
      </p>
    </section>
  )
}
