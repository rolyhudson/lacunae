import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { Link, Route, Routes } from 'react-router'
import { usePalette } from './design/tokens'

// Phase 0 smoke test: proves Router (with base path) and R3F work end to end.
// Replaced in Phase 3 once the Phase 1 design gate is passed.

function Home() {
  const c = usePalette()
  return (
    <main style={{ height: '100vh', display: 'grid', placeItems: 'center' }}>
      <div style={{ position: 'absolute', top: 'var(--s-5)', left: 'var(--s-5)', zIndex: 1 }}>
        <h1 style={{ margin: 0 }}>Lacunae</h1>
        <p style={{ margin: 0 }}>Applied research: design computation in AEC. Rebuild in progress.</p>
        <Link to="/about">about</Link>
      </div>
      <Canvas camera={{ position: [3, 3, 3] }}>
        <mesh>
          <icosahedronGeometry args={[1, 1]} />
          <meshBasicMaterial wireframe color={c.ink} />
        </mesh>
        <OrbitControls autoRotate />
      </Canvas>
    </main>
  )
}

function About() {
  return (
    <main style={{ padding: 'var(--s-5)' }}>
      <h1>About</h1>
      <Link to="/">home</Link>
    </main>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="*" element={<Home />} />
    </Routes>
  )
}
