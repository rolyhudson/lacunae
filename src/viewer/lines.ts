// Decoder for line models made by scripts/convert-3d.mjs (format lacunae-lines/1).
// Pure: no fetch, no DOM, so the poster script can run it in Node too.
import * as THREE from 'three'

/** Opening camera, written into the header by scripts/poster-3d.mjs so poster and viewer agree. */
export interface View {
  /** degrees around the vertical axis, 0 = looking along -Z */
  azimuth: number
  /** degrees above the horizon */
  elevation: number
  /** vertical field of view, degrees */
  fov: number
  /** width / height of the poster the view was framed for */
  aspect: number
  /** 1 fits the bounding sphere exactly; below 1 crops in */
  fit: number
  /** point the camera looks at and orbits, metres (the poster script centres the drawing on it) */
  target: [number, number, number]
}

export interface LinesHeader {
  format: 'lacunae-lines/1'
  source: string
  units: 'm'
  up: 'y'
  vertices: number
  segments: number
  index: 'uint16' | 'uint32'
  indexOffset: number
  min: [number, number, number]
  max: [number, number, number]
  radius: number
  precisionMm: number
  bytes: number
  view?: View
  poster?: string
}

export interface DecodedLines {
  /** positions in the unit cube (Uint16, normalised on the GPU: a quarter of the memory of floats) */
  geometry: THREE.BufferGeometry
  /** unit cube -> metres; set it as the object's matrix, never bake it into the normalised attribute */
  toMetres: THREE.Matrix4
}

export function decodeLines(header: LinesHeader, buf: ArrayBuffer): DecodedLines {
  const pos = new Uint16Array(buf, 0, header.vertices * 3)
  const idx = header.index === 'uint32'
    ? new Uint32Array(buf, header.indexOffset, header.segments * 2)
    : new Uint16Array(buf, header.indexOffset, header.segments * 2)
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3, true))
  geometry.setIndex(new THREE.BufferAttribute(idx, 1))
  geometry.boundingBox = new THREE.Box3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(1, 1, 1))
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0.5, 0.5, 0.5), Math.sqrt(3) / 2)
  const [x0, y0, z0] = header.min
  const [x1, y1, z1] = header.max
  const toMetres = new THREE.Matrix4().makeTranslation(x0, y0, z0).multiply(new THREE.Matrix4().makeScale(x1 - x0, y1 - y0, z1 - z0))
  return { geometry, toMetres }
}

/** Camera for a view, looking at view.target. Same maths for poster and viewer.
 *  `aspect` is the box the view is shown in. The drawing keeps the scale the poster has when CSS
 *  fits it into that box (mask-size: contain): distance comes from the poster's framing, and in a box
 *  narrower than the poster the field of view widens, so the viewer opens exactly on the poster. */
export function cameraFor(header: Pick<LinesHeader, 'radius'>, view: View, aspect = view.aspect): THREE.PerspectiveCamera {
  const v = THREE.MathUtils.degToRad(view.fov) / 2
  const h = Math.atan(Math.tan(v) * view.aspect)
  const dist = (header.radius * view.fit) / Math.sin(Math.min(v, h))
  const fov = aspect >= view.aspect ? view.fov : THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(v) * (view.aspect / aspect)))
  const cam = new THREE.PerspectiveCamera(fov, aspect, header.radius / 100, header.radius * 20)
  const az = THREE.MathUtils.degToRad(view.azimuth)
  const el = THREE.MathUtils.degToRad(view.elevation)
  const [tx, ty, tz] = view.target
  cam.position.set(tx + dist * Math.cos(el) * Math.sin(az), ty + dist * Math.sin(el), tz + dist * Math.cos(el) * Math.cos(az))
  cam.lookAt(tx, ty, tz)
  cam.updateMatrixWorld()
  return cam
}
