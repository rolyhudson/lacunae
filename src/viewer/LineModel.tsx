// Interactive line model. Loaded lazily by ModelHero, so three.js and R3F stay out of the page bundle.
// Opens on the poster's camera (header.view), renders on demand (no idle frames), never auto-rotates.
import { OrbitControls } from '@react-three/drei'
import { Canvas, useThree } from '@react-three/fiber'
import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, type ComponentRef, type ForwardedRef } from 'react'
import * as THREE from 'three'
import { usePalette } from '../design/tokens'
import { cameraFor, type DecodedLines, type LinesHeader } from './lines'

export interface LineModelHandle {
  /** degrees; positive turns the model to the left */
  orbit(dAzimuth: number, dElevation: number): void
  /** factor; below 1 moves closer */
  dolly(factor: number): void
  reset(): void
}

interface Props {
  header: LinesHeader
  lines: DecodedLines
  onReady?: () => void
}

const LineModel = forwardRef<LineModelHandle, Props>(function LineModel({ header, lines, onReady }, ref) {
  return (
    <Canvas
      frameloop="demand"
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
      camera={{ fov: header.view?.fov ?? 35 }}
      onCreated={() => onReady?.()}
    >
      <Scene header={header} lines={lines} handle={ref} />
    </Canvas>
  )
})
export default LineModel

const DEFAULT_VIEW = { azimuth: 30, elevation: 24, fov: 35, aspect: 16 / 9, fit: 0.6, target: [0, 0, 0] as [number, number, number] }

function Scene({ header, lines, handle }: { header: LinesHeader; lines: DecodedLines; handle: ForwardedRef<LineModelHandle> }) {
  const c = usePalette()
  const { camera, size, invalidate } = useThree()
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null)
  const aspect = size.width / size.height

  // R3F owns the camera and expects it to be mutated in place.
  const reset = useCallback(() => {
    const view = header.view ?? DEFAULT_VIEW
    const start = cameraFor(header, view, aspect)
    const cam = camera as THREE.PerspectiveCamera
    cam.position.copy(start.position)
    cam.fov = start.fov
    cam.aspect = aspect
    cam.near = start.near
    cam.far = start.far
    cam.updateProjectionMatrix()
    controls.current?.target.set(...view.target)
    controls.current?.update()
    invalidate()
  }, [header, aspect, camera, invalidate])
  // Re-frame on first mount and when the box changes shape, so the opening frame matches the poster.
  useEffect(reset, [reset])

  useImperativeHandle(handle, () => ({
    orbit(dAz, dEl) {
      const ctl = controls.current
      if (!ctl) return
      const offset = camera.position.clone().sub(ctl.target)
      const s = new THREE.Spherical().setFromVector3(offset)
      s.theta += THREE.MathUtils.degToRad(dAz)
      s.phi = THREE.MathUtils.clamp(s.phi - THREE.MathUtils.degToRad(dEl), 0.05, Math.PI - 0.05)
      camera.position.copy(ctl.target).add(offset.setFromSpherical(s))
      ctl.update()
      invalidate()
    },
    dolly(f) {
      const ctl = controls.current
      if (!ctl) return
      camera.position.sub(ctl.target).multiplyScalar(f).add(ctl.target)
      ctl.update()
      invalidate()
    },
    reset,
  }))

  const material = useMemo(() => new THREE.LineBasicMaterial(), [])
  useEffect(() => { material.color.set(c.ink); invalidate() }, [c.ink, material, invalidate])
  useEffect(() => () => { material.dispose(); lines.geometry.dispose() }, [material, lines])

  return (
    <>
      <lineSegments geometry={lines.geometry} material={material} matrix={lines.toMetres} matrixAutoUpdate={false} />
      <OrbitControls
        ref={controls}
        makeDefault
        enableDamping={false}
        minDistance={header.radius * 0.15}
        maxDistance={header.radius * 6}
        onChange={() => invalidate()}
      />
    </>
  )
}
