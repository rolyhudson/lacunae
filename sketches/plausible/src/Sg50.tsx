import Nums from '../../../src/design/Nums'
import { fmtNum } from '../../../src/design/numbers'
import { OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { useEffect, useState } from 'react'
import { loadSg50, type Step, type StepGeo } from './data'
import ShiftView from './ShiftView'
import { usePalette } from '../../../src/design/tokens'

type Loaded = Awaited<ReturnType<typeof loadSg50>>

const fmt = (n: number) => fmtNum(n, 3)
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function dayGap(a: string, b: string) {
  const d = Math.round((Date.parse(b) - Date.parse(a)) / 86400000)
  return d === 0 ? 'same day' : `+${d} d`
}

function Scene({ geo, radius }: { geo: StepGeo; radius: number }) {
  const c = usePalette()
  return (
    <>
      <color attach="background" args={[c.paper]} />
      {/* ghost: in the previous step, not in this one */}
      <lineSegments geometry={geo.removed}>
        <lineBasicMaterial color={c.ghost} transparent opacity={0.55} />
      </lineSegments>
      {/* carried over */}
      <lineSegments geometry={geo.base}>
        <lineBasicMaterial color={c.ink} />
      </lineSegments>
      {/* added by this step */}
      <lineSegments geometry={geo.added}>
        <lineBasicMaterial color={c.hot} />
      </lineSegments>
      <ShiftView />
      <OrbitControls makeDefault enableDamping autoRotate={!reduced()} autoRotateSpeed={0.6} maxDistance={radius * 6} />
    </>
  )
}

function Consequence({ step, prev }: { step: Step; prev?: Step }) {
  return (
    <div className="conseq" aria-live="polite">
      <div className="stat">
        <span className="stat-n"><Nums>{fmt(step.segments)}</Nums></span>
        <span className="stat-l">line segments</span>
      </div>
      <div className="stat">
        <span className="stat-n"><Nums>{fmt(step.lengthM)}</Nums><small> m</small></span>
        <span className="stat-l">of linework</span>
      </div>
      {step.comparable ? (
        <div className="stat">
          <span className="stat-n hot">+<Nums>{fmt(step.added ?? 0)}</Nums></span>
          <span className="stat-l">
            added this step
            <Nums>{step.removed ? `, ${fmt(step.removed)} dropped` : ', none dropped'}</Nums>
          </span>
        </div>
      ) : (
        <div className="stat wide">
          <span className="stat-l">
            <Nums>{prev
              ? `A different layer of the model, so it is not compared with the previous step. Only ${fmt(step.carried ?? 0)} of its ${fmt(prev.segments)} segments carry over.`
              : 'The starting point: the proposal received from the architect\u2019s team.'}</Nums>
          </span>
        </div>
      )}
    </div>
  )
}

export default function Sg50() {
  const [data, setData] = useState<Loaded | null>(null)
  // Deep link to a step: #/sg50?step=4
  const [i, setI] = useState(() => {
    const n = Number(new URLSearchParams(window.location.hash.split('?')[1]).get('step'))
    return Number.isInteger(n) && n >= 1 ? n - 1 : 0
  })
  const [err, setErr] = useState(false)

  useEffect(() => {
    loadSg50().then(setData, () => setErr(true))
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!data) return
      if (e.key === 'ArrowRight') setI((v) => Math.min(v + 1, data.steps.length - 1))
      if (e.key === 'ArrowLeft') setI((v) => Math.max(v - 1, 0))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [data])

  if (err) return <p className="status">Could not load the SG50 data. Run <code>npm run sketch:data</code>.</p>
  if (!data) return <p className="status">Loading 10 steps of geometry&hellip;</p>

  const { steps, geos, radius } = data
  const step = steps[Math.min(i, steps.length - 1)]
  const t0 = Date.parse(steps[0].date)
  const span = Date.parse(steps[steps.length - 1].date) - t0

  return (
    <div className="stage">
      <div className="canvas" role="img" aria-label={`3D line model of the SG50 pavilion, step ${i + 1} of ${steps.length}: ${step.caption}`}>
        <Canvas camera={{ position: [radius * 1.5, radius * 0.9, radius * 1.5], fov: 35, near: 0.1, far: radius * 40 }} dpr={[1, 2]}>
          <Scene geo={geos[i]} radius={radius} />
        </Canvas>
      </div>

      <header className="stage-head">
        <a className="back" href="#/band/building">&larr; Building</a>
        <div className="head-text">
          <p className="eyebrow">SG50 &middot; Singapore &middot; 2015</p>
          <h1 className="display says">Ten steps to a pavilion that can be built</h1>
          <p className="lede">
            Rationalising the geometry of Singapore&rsquo;s 50th anniversary pavilion. Each step is a dated export from the working model, 4 May to 18 June 2015.
          </p>
        </div>
      </header>

      <section className="panel" aria-label="Rationalisation steps">
        <div className="rail" aria-hidden="true">
          {steps.map((s, k) => (
            <span key={s.id} className={k === i ? 'mark on' : 'mark'} style={{ left: `${((Date.parse(s.date) - t0) / span) * 100}%` }} />
          ))}
        </div>
        <div className="rail-labels" aria-hidden="true">
          <span>4 May 2015</span>
          <span>18 June 2015</span>
        </div>

        <ol className="steps">
          {steps.map((s, k) => (
            <li key={s.id}>
              <button type="button" className={k === i ? 'on' : ''} aria-current={k === i ? 'step' : undefined} onClick={() => setI(k)}>
                <span className="n">{k + 1}</span>
                <span className="gap">{k === 0 ? 'start' : dayGap(steps[k - 1].date, s.date)}</span>
              </button>
            </li>
          ))}
        </ol>

        <p className="caption">
          <span className="date">{new Date(step.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
          {step.caption}
        </p>

        <Consequence step={step} prev={steps[i - 1]} />

        <ul className="legend" aria-label="Legend">
          <li><i className="k carried" /> carried over from the previous step</li>
          <li><i className="k added" /> added by this step</li>
          <li><i className="k gone" /> in the previous step, not in this one</li>
        </ul>
        <p className="fine">Arrow keys step through. Drag to orbit. Counts are line segments in each exported step; units assumed millimetres.</p>
      </section>
    </div>
  )
}
