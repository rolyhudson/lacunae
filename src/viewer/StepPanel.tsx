// The step-through panel (4.4), carried over from the approved Plausible SG50 sketch: a dated rail, ten
// step buttons, the caption, what changed (computed, never invented) and a legend. Works without the 3D
// model: the numbers and captions are the same whether or not the viewer has loaded.
import { useEffect } from 'react'
import Nums from '../design/Nums'
import { fmtNum } from '../design/numbers'
import type { StepInfo } from './steps'

const fmt = (n: number) => fmtNum(n, 3)
const dayGap = (a: string, b: string) => {
  const d = Math.round((Date.parse(b) - Date.parse(a)) / 86400000)
  return d === 0 ? 'same day' : `+${d} d`
}
const long = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

interface Props {
  steps: StepInfo[]
  step: number
  onStep: (i: number) => void
}

export default function StepPanel({ steps, step: i, onStep }: Props) {
  const s = steps[i]
  const prev = steps[i - 1]
  const t0 = Date.parse(steps[0].date)
  const span = Date.parse(steps[steps.length - 1].date) - t0

  // Arrow keys step through, unless the reader is in a field or a modifier is held.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
      const t = e.target as HTMLElement | null
      if (t && /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return
      if (e.key === 'ArrowRight') onStep(Math.min(i + 1, steps.length - 1))
      if (e.key === 'ArrowLeft') onStep(Math.max(i - 1, 0))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [i, steps.length, onStep])

  return (
    <section className="step-panel" aria-label="Rationalisation steps">
      <div className="rail" aria-hidden="true">
        {steps.map((x, k) => (
          <span key={x.id} className={k === i ? 'mark on' : 'mark'} style={{ left: `${((Date.parse(x.date) - t0) / span) * 100}%` }} />
        ))}
      </div>
      <div className="rail-labels" aria-hidden="true">
        <span>{long(steps[0].date)}</span>
        <span>{long(steps[steps.length - 1].date)}</span>
      </div>

      <ol className="steps">
        {steps.map((x, k) => (
          <li key={x.id}>
            <button type="button" className={k === i ? 'on' : ''} aria-current={k === i ? 'step' : undefined} aria-label={`Step ${k + 1}, ${long(x.date)}: ${x.caption}`} onClick={() => onStep(k)}>
              <span className="n">{k + 1}</span>
              <span className="gap">{k === 0 ? 'start' : dayGap(steps[k - 1].date, x.date)}</span>
            </button>
          </li>
        ))}
      </ol>

      <p className="step-caption">
        <span className="date">{long(s.date)}</span>
        {s.caption}
      </p>

      <div className="conseq" aria-live="polite">
        <div className="stat">
          <span className="stat-n"><Nums>{fmt(s.segments)}</Nums></span>
          <span className="stat-l">line segments</span>
        </div>
        <div className="stat">
          <span className="stat-n"><Nums>{fmt(s.lengthM)}</Nums><small> m</small></span>
          <span className="stat-l">of linework</span>
        </div>
        {s.comparable ? (
          <div className="stat">
            <span className="stat-n hot">+<Nums>{fmt(s.added ?? 0)}</Nums></span>
            <span className="stat-l"><Nums>{`added this step${s.removed ? `, ${fmt(s.removed)} dropped` : ', none dropped'}`}</Nums></span>
          </div>
        ) : (
          <div className="stat wide">
            <span className="stat-l">
              <Nums>{prev
                ? `A different layer of the model, so it is not compared with the previous step. Only ${fmt(s.carried ?? 0)} of its ${fmt(prev.segments)} segments carry over.`
                : 'The starting point: the proposal received from the architect\u2019s team.'}</Nums>
            </span>
          </div>
        )}
      </div>

      <ul className="legend" aria-label="Legend">
        <li><i className="k carried" /> carried over from the previous step</li>
        <li><i className="k added" /> added by this step</li>
        <li><i className="k gone" /> in the previous step, not in this one</li>
      </ul>
      <p className="fine mono">Arrow keys step through. Counts are line segments in each exported step.</p>
    </section>
  )
}
