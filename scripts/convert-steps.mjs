// Converts the SG50 process exports (dated line models in one shared coordinate frame) into one compact
// file for the step viewer (format `lacunae-steps/1`), from the same legacy `var coords=[...]` data.
//
//   LACUNAE_SRC=<archive> node scripts/convert-steps.mjs <out-dir> <name>
//
// Reads LACUNAE_SRC (never modified). Writes <out-dir>/<name>.bin and <name>.json. Z-up mm -> Y-up m,
// centred on the union of all steps so the camera never jumps between steps. Positions are Uint16 over
// that box (endpoints, unwelded: 12 bytes a segment).
//
// For each step the .bin holds, in order, each padded to 4 bytes:
//   segments  Uint16[n * 6]   base + added segments of this step
//   isNew     Uint8[n]        1 = not in the previous step (only where the step is comparable)
//   dropped   Uint16[m * 6]   segments in the previous step and gone now (the dead ends)
// A step is "comparable" only when at least half of the previous step carries over: some exports are a
// different layer of the model (arches only, nodes only), and diffing those would falsely report mass
// deletion. Lesson from the sketch: a consequence display that lies is worse than none.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const [outDir, name] = process.argv.slice(2)
const SRC = process.env.LACUNAE_SRC
if (!SRC || !outDir || !name) {
  console.error('Usage: LACUNAE_SRC=<archive> node scripts/convert-steps.mjs <out-dir> <name>')
  process.exit(1)
}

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

const read = (file) => {
  const m = readFileSync(join(SRC, 'SG50', 'processModels', file), 'utf8').match(/var\s+coords\s*=\s*\[([\s\S]*?)\]/)
  if (!m) throw new Error(`no coords array in ${file}`)
  const nums = m[1].split(',').map(Number).filter(Number.isFinite)
  return nums.slice(0, nums.length - (nums.length % 6))
}
const raw = STEPS.map(([f]) => read(f))

// Shared frame: Y-up metres centred on the union box.
const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]
for (const c of raw) for (let i = 0; i < c.length; i += 3) for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], c[i + a]); hi[a] = Math.max(hi[a], c[i + a]) }
const ctr = lo.map((v, a) => (v + hi[a]) / 2)
const yup = (c, i) => [(c[i] - ctr[0]) / 1000, (c[i + 2] - ctr[2]) / 1000, -(c[i + 1] - ctr[1]) / 1000]
const min = [(lo[0] - ctr[0]) / 1000, (lo[2] - ctr[2]) / 1000, -(hi[1] - ctr[1]) / 1000]
const max = [(hi[0] - ctr[0]) / 1000, (hi[2] - ctr[2]) / 1000, -(lo[1] - ctr[1]) / 1000]
const span = max.map((v, a) => v - min[a] || 1)
const radius = Math.hypot(...span) / 2

const quant = (c) => {
  const out = new Uint16Array(c.length)
  for (let i = 0; i < c.length; i += 3) {
    const p = yup(c, i)
    for (let a = 0; a < 3; a++) out[i + a] = Math.round(((p[a] - min[a]) / span[a]) * 65535)
  }
  return out
}
const q10 = (v) => Math.round(v / 10)
const key = (c, i) => {
  const a = `${q10(c[i])},${q10(c[i + 1])},${q10(c[i + 2])}`
  const b = `${q10(c[i + 3])},${q10(c[i + 4])},${q10(c[i + 5])}`
  return a < b ? `${a}|${b}` : `${b}|${a}`
}

const parts = []
let offset = 0
const push = (typed) => {
  const bytes = new Uint8Array(typed.buffer, typed.byteOffset, typed.byteLength)
  const at = offset
  parts.push(bytes)
  const pad = (4 - (bytes.length % 4)) % 4
  if (pad) parts.push(new Uint8Array(pad))
  offset += bytes.length + pad
  return at
}

const steps = []
let prevKeys = null, prev = null
raw.forEach((c, n) => {
  const keys = new Set(), flags = new Uint8Array(c.length / 6)
  let length = 0
  for (let s = 0; s < flags.length; s++) {
    const i = s * 6, k = key(c, i)
    keys.add(k)
    flags[s] = prevKeys && !prevKeys.has(k) ? 1 : 0
    length += Math.hypot(c[i + 3] - c[i], c[i + 4] - c[i + 1], c[i + 5] - c[i + 2])
  }
  let dropped = [], carried = 0
  if (prevKeys) for (let i = 0; i < prev.length; i += 6) (keys.has(key(prev, i)) ? carried++ : dropped.push(...prev.slice(i, i + 6)))
  const comparable = !!prevKeys && carried / (prev.length / 6) >= 0.5
  if (!comparable) { flags.fill(0); dropped = [] }
  const segAt = push(quant(c))
  const newAt = push(flags)
  const dropAt = push(quant(dropped))
  steps.push({
    id: `step-${String(n + 1).padStart(2, '0')}`,
    date: STEPS[n][1],
    caption: STEPS[n][2],
    segments: flags.length,
    lengthM: Math.round(length / 1000),
    comparable,
    carried: prevKeys ? carried : null,
    added: comparable ? flags.reduce((a, b) => a + b, 0) : null,
    removed: comparable ? dropped.length / 6 : null,
    at: { segments: segAt, isNew: newAt, dropped: dropAt, droppedCount: dropped.length / 6 },
  })
  prevKeys = keys; prev = c
})

const out = new Uint8Array(offset)
let o = 0
for (const p of parts) { out.set(p, o); o += p.length }
const r3 = (v) => Math.round(v * 1000) / 1000
const header = { format: 'lacunae-steps/1', source: 'SG50 process exports', units: 'm', up: 'y', min: min.map(r3), max: max.map(r3), radius: r3(radius), bytes: out.byteLength, steps }
mkdirSync(outDir, { recursive: true })
writeFileSync(join(outDir, `${name}.bin`), out)
writeFileSync(join(outDir, `${name}.json`), JSON.stringify(header, null, 2) + '\n')
console.log(`${steps.length} steps -> ${(out.byteLength / 1024).toFixed(0)} KB, extent ${span.map((s) => s.toFixed(1)).join(' x ')} m`)
console.table(steps.map(({ id, segments, comparable, added, removed }) => ({ id, segments, comparable, added, removed })))
