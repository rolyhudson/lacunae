import * as THREE from 'three'

export const dataUrl = (path: string) => `${import.meta.env.BASE_URL}data/${path}`

const bin = (path: string) => fetch(dataUrl(path)).then((r) => r.arrayBuffer())

export interface Step {
  id: string
  date: string
  caption: string
  segments: number
  lengthM: number
  comparable: boolean
  carried: number | null
  added: number | null
  removed: number | null
}

export interface StepGeo {
  base: THREE.BufferGeometry
  added: THREE.BufferGeometry
  removed: THREE.BufferGeometry
}

const geo = (arr: number[] | Float32Array) =>
  new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(arr), 3))

export async function loadSg50() {
  const meta: { radius: number; steps: Step[] } = await fetch(dataUrl('sg50/steps.json')).then((r) => r.json())
  const geos: StepGeo[] = await Promise.all(
    meta.steps.map(async (s) => {
      const [pos, flags, rem] = await Promise.all([bin(`sg50/${s.id}.pos.bin`), bin(`sg50/${s.id}.new.bin`), bin(`sg50/${s.id}.rem.bin`)])
      const p = new Float32Array(pos)
      const f = new Uint8Array(flags)
      const base: number[] = []
      const added: number[] = []
      for (let seg = 0; seg < f.length; seg++) {
        const out = f[seg] ? added : base
        for (let k = 0; k < 6; k++) out.push(p[seg * 6 + k])
      }
      return { base: geo(base), added: geo(added), removed: geo(new Float32Array(rem)) }
    }),
  )
  return { radius: meta.radius, steps: meta.steps, geos }
}

export async function loadBowl() {
  const meta: { vertices: number; faces: number; distinctColours: number; radius: number; bboxRawUnits: number[] } = await fetch(dataUrl('bowl/bowl.json')).then((r) => r.json())
  const [pos, idx, col] = await Promise.all([bin('bowl/bowl.pos.bin'), bin('bowl/bowl.idx.bin'), bin('bowl/bowl.col.bin')])
  const v = new Float32Array(pos)
  const i = new Uint16Array(idx)
  const c = new Uint8Array(col)
  // Non-indexed so each face can carry its own analysis colour.
  const positions = new Float32Array(meta.faces * 9)
  const colours = new Float32Array(meta.faces * 9)
  const tmp = new THREE.Color()
  let minY = Infinity
  let maxY = -Infinity
  for (let f = 0; f < meta.faces; f++) {
    tmp.setRGB(c[f * 3] / 255, c[f * 3 + 1] / 255, c[f * 3 + 2] / 255, THREE.SRGBColorSpace)
    for (let k = 0; k < 3; k++) {
      const vi = i[f * 3 + k] * 3
      positions.set([v[vi], v[vi + 1], v[vi + 2]], f * 9 + k * 3)
      colours.set([tmp.r, tmp.g, tmp.b], f * 9 + k * 3)
      minY = Math.min(minY, v[vi + 1])
      maxY = Math.max(maxY, v[vi + 1])
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(colours, 3))
  return { geometry, meta, minY, maxY }
}
