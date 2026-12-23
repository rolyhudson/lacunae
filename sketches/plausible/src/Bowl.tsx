import { OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { useEffect, useMemo, useState } from 'react'
import * as THREE from 'three'
import { loadBowl } from './data'
import ShiftView from './ShiftView'
import { usePalette } from '../../../src/design/tokens'
import Nums from '../../../src/design/Nums'
import { fmtNum } from '../../../src/design/numbers'

type Loaded = Awaited<ReturnType<typeof loadBowl>>

const fmt = (n: number) => fmtNum(n, 3)
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function Scene({ data, height }: { data: Loaded; height: number }) {
  // Horizontal section: keep everything at or below `height`.
  const c = usePalette()
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, -1, 0), height), [height])
  return (
    <>
      <color attach="background" args={[c.plate]} /* result colours stay on a light plate in both modes */ />
      <mesh geometry={data.geometry}>
        <meshBasicMaterial vertexColors side={THREE.DoubleSide} clippingPlanes={[plane]} />
      </mesh>
      <ShiftView fraction={0.18} />
      <OrbitControls makeDefault enableDamping autoRotate={!reduced()} autoRotateSpeed={0.5} maxDistance={data.meta.radius * 6} />
    </>
  )
}

export default function Bowl() {
  const [data, setData] = useState<Loaded | null>(null)
  // Deep link to a section height: #/bowl?section=40
  const [pct, setPct] = useState(() => {
    const n = Number(new URLSearchParams(window.location.hash.split('?')[1]).get('section'))
    return Number.isFinite(n) && n >= 5 && n <= 100 ? n : 100
  })
  const [err, setErr] = useState(false)

  useEffect(() => {
    loadBowl().then(setData, () => setErr(true))
  }, [])

  if (err) return <p className="status">Could not load the bowl data. Run <code>npm run sketch:data</code>.</p>
  if (!data) return <p className="status"><Nums>{'Loading 60015 analysed faces\u2026'}</Nums></p>

  const { meta, minY, maxY } = data
  const height = minY + ((maxY - minY) * pct) / 100
  const [w, , d] = meta.bboxRawUnits.map((u) => Math.round(u / 1000))
  const r = meta.radius

  return (
    <div className="stage">
      <div className="canvas" role="img" aria-label="3D model of a stadium seating bowl, every face coloured by its analysis result">
        <Canvas camera={{ position: [r * 2.2, r * 1.5, r * 2.2], fov: 35, near: 0.5, far: r * 40 }} dpr={[1, 2]} gl={{ localClippingEnabled: true }}>
          <Scene data={data} height={height} />
        </Canvas>
      </div>

      <header className="stage-head">
        <a className="back" href="#/band/building">&larr; Building</a>
        <div className="head-text">
          <p className="eyebrow">Seating Bowl Generator &middot; 2012</p>
          <h1 className="display says"><Nums>About 15000 seats, each scored for its view</Nums></h1>
          <p className="lede">
            A generated stadium bowl. The colour on each face is the view quality the analysis gave it.
          </p>
        </div>
      </header>

      <section className="panel" aria-label="Section control">
        <div className="conseq">
          <div className="stat"><span className="stat-n"><Nums>{fmt(meta.faces)}</Nums></span><span className="stat-l">analysed faces (about 4 per seat)</span></div>
          <div className="stat"><span className="stat-n">{meta.distinctColours}</span><span className="stat-l">distinct result colours</span></div>
          <div className="stat"><span className="stat-n">{w} <small>&times;</small> {d}<small> m</small></span><span className="stat-l">footprint, units assumed mm</span></div>
        </div>

        <label className="slider">
          <span>Section height</span>
          <input type="range" min={5} max={100} step={1} value={pct} onChange={(e) => setPct(Number(e.target.value))} aria-valuetext={`${pct} percent of bowl height`} />
          <output>{pct}%</output>
        </label>

        <p className="fine">
          Sweep the section to read the rows tier by tier. The colour legend was not kept with this export, so the sketch shows the pattern of the analysis, not values.
        </p>
      </section>
    </div>
  )
}
