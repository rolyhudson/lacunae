// Decoder for step models made by scripts/convert-steps.mjs (format lacunae-steps/1): a sequence of dated
// line models in one shared frame, each with the segments that are new and the ones the step dropped.
// Pure like lines.ts: no fetch, no DOM.
import * as THREE from 'three'
import type { View } from './lines'

export interface StepInfo {
  id: string
  /** ISO date; null when the exports are undated (Daegu Library) */
  date: string | null
  caption: string
  /** short button label under the step number, where there is no date gap to show */
  label?: string
  /** replaces the generic "not compared" sentence for a step that is not a diff of the previous one */
  note?: string
  /** mesh steps: triangles and distinct vertices in the source mesh */
  faces?: number
  vertices?: number
  segments: number
  lengthM: number
  /** false when the export is a different layer of the model, so a diff with the previous step would lie */
  comparable: boolean
  carried: number | null
  added: number | null
  removed: number | null
  at: { segments: number; isNew: number; dropped: number; droppedCount: number; /** mesh steps: Uint16[faces * 9] */ tris?: number }
}

export interface StepsHeader {
  format: 'lacunae-steps/1'
  source: string
  /** the panel's aria label; default "Rationalisation steps" */
  title?: string
  /** what a segment is called in the counts; default "line segments" */
  noun?: string
  units: 'm'
  up: 'y'
  min: [number, number, number]
  max: [number, number, number]
  radius: number
  bytes: number
  steps: StepInfo[]
  view?: View
  poster?: string
}

export interface StepGeometry {
  /** in the previous step and in this one */
  base: THREE.BufferGeometry
  /** new in this step */
  added: THREE.BufferGeometry
  /** in the previous step and gone from this one */
  dropped: THREE.BufferGeometry
  /** mesh steps: the triangles, drawn as a translucent fill under the edges */
  faces?: THREE.BufferGeometry
}

export interface DecodedSteps {
  steps: StepGeometry[]
  /** unit cube -> metres, as for lines: set as each object's matrix */
  toMetres: THREE.Matrix4
}

const geom = (pos: Uint16Array) => {
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3, true))
  g.boundingBox = new THREE.Box3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(1, 1, 1))
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0.5, 0.5, 0.5), Math.sqrt(3) / 2)
  return g
}

export function decodeSteps(header: StepsHeader, buf: ArrayBuffer): DecodedSteps {
  const steps = header.steps.map((s) => {
    const all = new Uint16Array(buf, s.at.segments, s.segments * 6)
    const isNew = new Uint8Array(buf, s.at.isNew, s.segments)
    const dropped = new Uint16Array(buf, s.at.dropped, s.at.droppedCount * 6)
    let nNew = 0
    for (let i = 0; i < isNew.length; i++) nNew += isNew[i]
    const base = new Uint16Array((s.segments - nNew) * 6)
    const added = new Uint16Array(nNew * 6)
    let b = 0, a = 0
    for (let i = 0; i < s.segments; i++) {
      const seg = all.subarray(i * 6, i * 6 + 6)
      if (isNew[i]) { added.set(seg, a); a += 6 } else { base.set(seg, b); b += 6 }
    }
    return {
      base: geom(base),
      added: geom(added),
      dropped: geom(dropped.slice()),
      ...(s.at.tris !== undefined && s.faces ? { faces: geom(new Uint16Array(buf, s.at.tris, s.faces * 9).slice()) } : {}),
    }
  })
  const [x0, y0, z0] = header.min
  const [x1, y1, z1] = header.max
  const toMetres = new THREE.Matrix4().makeTranslation(x0, y0, z0).multiply(new THREE.Matrix4().makeScale(x1 - x0, y1 - y0, z1 - z0))
  return { steps, toMetres }
}
