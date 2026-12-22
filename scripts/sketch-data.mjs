// Converts legacy SG50 process steps and the seating-bowl analysis mesh into compact
// binary for the Plausible sketch. Reads LACUNAE_SRC (never modified), writes
// sketches/plausible/public/data/. Usage: LACUNAE_SRC=<archive> node scripts/sketch-data.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const SRC = process.env.LACUNAE_SRC
if (!SRC) {
  console.error('Set LACUNAE_SRC to the legacy archive folder.')
  process.exit(1)
}
const OUT = join(import.meta.dirname, '..', 'sketches', 'plausible', 'public', 'data')
mkdirSync(join(OUT, 'sg50'), { recursive: true })
mkdirSync(join(OUT, 'bowl'), { recursive: true })

// Legacy data is Z-up CAD millimetres. Output is Y-up metres: (x, z, -y) / 1000.
const toYUp = (x, y, z, c) => [(x - c[0]) / 1000, (z - c[2]) / 1000, -(y - c[1]) / 1000]

// ---------- SG50: steps that share one coordinate frame, in date order ----------
const STEPS = [
  ['SUTD04Lines.js', '2015-05-04', 'New proposal by SUTD'],
  ['rational06.js', '2015-05-06', 'Extract and fit planar, arc-based arches'],
  ['rational07.js', '2015-05-06', 'Lace primary purlins between arches'],
  ['rational08.js', '2015-05-06', 'Lace secondary purlins between primaries'],
  ['rational11.js', '2015-05-08', 'Offset to define inner and outer surface panel outlines'],
  ['rational13aArches.js', '2015-05-22', 'Set some arches on rotated planes'],
  ['rational13.js', '2015-05-23', 'Apply algorithm to provide cleaner nodes in the centre triangle'],
  ['rational14rotatedArches.js', '2015-05-24', 'Nodes manually shifted by SUTD; process adapted to read nodes from file'],
  ['rational15PrimOrient.js', '2015-06-16', 'Orientation vectors for primary purlins'],
  ['rational15SecOrient.js', '2015-06-18', 'Orientation vectors for secondary purlins'],
]

const readCoords = (file) => {
  const text = readFileSync(join(SRC, 'SG50', 'processModels', file), 'utf8')
  const m = text.match(/var\s+coords\s*=\s*\[([\s\S]*?)\]/)
  if (!m) throw new Error(`no coords array in ${file}`)
  const nums = m[1].split(',').map(Number).filter((n) => Number.isFinite(n))
  return nums.slice(0, nums.length - (nums.length % 6)) // whole segments only
}

const raw = STEPS.map(([file]) => readCoords(file))

// One shared centre so the camera never jumps between steps.
const min = [Infinity, Infinity, Infinity]
const max = [-Infinity, -Infinity, -Infinity]
for (const c of raw) for (let i = 0; i < c.length; i += 3) for (let a = 0; a < 3; a++) {
  min[a] = Math.min(min[a], c[i + a])
  max[a] = Math.max(max[a], c[i + a])
}
const centre = min.map((v, a) => (v + max[a]) / 2)

// Segment key, direction-agnostic, quantised to 10 mm, so consecutive steps can be diffed.
const q = (v) => Math.round(v / 10)
const key = (c, i) => {
  const a = `${q(c[i])},${q(c[i + 1])},${q(c[i + 2])}`
  const b = `${q(c[i + 3])},${q(c[i + 4])},${q(c[i + 5])}`
  return a < b ? `${a}|${b}` : `${b}|${a}`
}

const steps = []
let prevKeys = null
let prevCoords = null
let radius = 0
raw.forEach((c, n) => {
  const keys = new Set()
  const flags = new Uint8Array(c.length / 6)
  let length = 0
  for (let s = 0; s < flags.length; s++) {
    const i = s * 6
    const k = key(c, i)
    keys.add(k)
    flags[s] = prevKeys && !prevKeys.has(k) ? 1 : 0
    length += Math.hypot(c[i + 3] - c[i], c[i + 4] - c[i + 1], c[i + 5] - c[i + 2])
  }
  // Segments that existed in the previous step and are gone now (the dead ends).
  // Some exports are a different *layer* of the model rather than an edit of the previous
  // step (e.g. arches only, after arches + purlins). Comparing those would falsely report
  // mass deletion, so a diff is only shown when at least half of the previous step carries over.
  let removed = []
  let carried = 0
  if (prevKeys) {
    for (let i = 0; i < prevCoords.length; i += 6) {
      if (keys.has(key(prevCoords, i))) carried++
      else removed.push(...prevCoords.slice(i, i + 6))
    }
  }
  const comparable = !!prevKeys && carried / (prevCoords.length / 6) >= 0.5
  if (!comparable) {
    flags.fill(0)
    removed = []
  }
  const pos = new Float32Array(c.length)
  for (let i = 0; i < c.length; i += 3) {
    const p = toYUp(c[i], c[i + 1], c[i + 2], centre)
    pos.set(p, i)
    radius = Math.max(radius, Math.hypot(...p))
  }
  const rem = new Float32Array(removed.length)
  for (let i = 0; i < removed.length; i += 3) rem.set(toYUp(removed[i], removed[i + 1], removed[i + 2], centre), i)

  const id = `step-${String(n + 1).padStart(2, '0')}`
  writeFileSync(join(OUT, 'sg50', `${id}.pos.bin`), Buffer.from(pos.buffer))
  writeFileSync(join(OUT, 'sg50', `${id}.new.bin`), Buffer.from(flags))
  writeFileSync(join(OUT, 'sg50', `${id}.rem.bin`), Buffer.from(rem.buffer))
  steps.push({
    id,
    date: STEPS[n][1],
    caption: STEPS[n][2],
    segments: flags.length,
    lengthM: Math.round(length / 1000),
    comparable,
    carried: prevKeys ? carried : null,
    added: comparable ? flags.reduce((a, b) => a + b, 0) : null,
    removed: comparable ? removed.length / 6 : null,
  })
  prevKeys = keys
  prevCoords = c
})
writeFileSync(join(OUT, 'sg50', 'steps.json'), JSON.stringify({ radius: +radius.toFixed(2), steps }, null, 2))
console.table(steps.map(({ id, date, segments, lengthM, comparable, added, removed }) => ({ id, date, segments, lengthM, comparable, added, removed })))
console.log('SG50 radius (m):', radius.toFixed(1))

// ---------- Seating bowl: analysis mesh, one colour per face ----------
const bowl = JSON.parse(readFileSync(join(SRC, 'Seating Bowl Generator', 'results.js'), 'utf8'))
const v = bowl.vertices
const bmin = [Infinity, Infinity, Infinity]
const bmax = [-Infinity, -Infinity, -Infinity]
for (let i = 0; i < v.length; i += 3) for (let a = 0; a < 3; a++) {
  bmin[a] = Math.min(bmin[a], v[i + a])
  bmax[a] = Math.max(bmax[a], v[i + a])
}
const bc = bmin.map((x, a) => (x + bmax[a]) / 2)
const bpos = new Float32Array(v.length)
let bradius = 0
for (let i = 0; i < v.length; i += 3) {
  const p = toYUp(v[i], v[i + 1], v[i + 2], bc)
  bpos.set(p, i)
  bradius = Math.max(bradius, Math.hypot(...p))
}
// This export's faces are [64, a, b, c, colourIndex] (stride 5); colourIndex indexes `colors`.
const nFaces = bowl.faces.length / 5
const idx = new Uint16Array(nFaces * 3)
const col = new Uint8Array(nFaces * 3)
const distinct = new Set()
for (let f = 0; f < nFaces; f++) {
  const o = f * 5
  if (bowl.faces[o] !== 64) throw new Error(`unexpected face type ${bowl.faces[o]} at ${f}`)
  idx.set([bowl.faces[o + 1], bowl.faces[o + 2], bowl.faces[o + 3]], f * 3)
  const c = bowl.colors[bowl.faces[o + 4]]
  distinct.add(c)
  col.set([(c >> 16) & 255, (c >> 8) & 255, c & 255], f * 3)
}
writeFileSync(join(OUT, 'bowl', 'bowl.pos.bin'), Buffer.from(bpos.buffer))
writeFileSync(join(OUT, 'bowl', 'bowl.idx.bin'), Buffer.from(idx.buffer))
writeFileSync(join(OUT, 'bowl', 'bowl.col.bin'), Buffer.from(col))
writeFileSync(
  join(OUT, 'bowl', 'bowl.json'),
  JSON.stringify({ vertices: v.length / 3, faces: nFaces, distinctColours: distinct.size, radius: +bradius.toFixed(2), bboxRawUnits: bmax.map((x, a) => Math.round(x - bmin[a])) }, null, 2),
)
console.log('bowl:', { vertices: v.length / 3, faces: nFaces, distinctColours: distinct.size, radius: +bradius.toFixed(1), rawBBox: bmax.map((x, a) => Math.round(x - bmin[a])) })
