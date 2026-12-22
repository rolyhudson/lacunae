import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import type { PerspectiveCamera } from 'three'

/**
 * Nudges the model toward the right on wide screens so it clears the title block,
 * without changing the camera or the orbit target.
 */
export default function ShiftView({ fraction = 0.14 }: { fraction?: number }) {
  const camera = useThree((s) => s.camera) as PerspectiveCamera
  const { width, height } = useThree((s) => s.size)
  useEffect(() => {
    if (width > 900) camera.setViewOffset(width, height, -width * fraction, 0, width, height)
    else camera.clearViewOffset()
    camera.updateProjectionMatrix()
    return () => {
      camera.clearViewOffset()
      camera.updateProjectionMatrix()
    }
  }, [camera, width, height, fraction])
  return null
}
