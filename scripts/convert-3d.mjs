// Converts a legacy line model (`var coords=[x,y,z, x,y,z, ...]`, one segment per 6 numbers,
// or a three.js JSON mesh, drawn as its face edges,
// Z-up CAD millimetres) into a compact binary plus a small JSON header for src/viewer.
//
//   LACUNAE_SRC=<archive> node scripts/convert-3d.mjs "<project>/<file>.js" <out-dir> <name> [--up-y] [--metres]
//
// Reads from LACUNAE_SRC (never modified). Writes <out-dir>/<name>.bin and <name>.json.
// Output is Y-up metres centred on the model's bounding box: (x, z, -y) / 1000.
// Shared vertices are welded at 1 mm and duplicate segments dropped, then positions are
// quantised to Uint16 per axis over the bounding box. The header records the precision.
//
// .bin layout (little-endian): positions Uint16[vertices * 3], then indices
// Uint16|Uint32[segments * 2] (header.index says which), padded to 4 bytes between.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'

const [file, outDir, name, ...flags] = process.argv.slice(2)
const metres = flags.includes('--metres') // source units are metres, not millimetres (SQ_85 36-panel model)
const upY = flags.includes('--up-y') // the source is already Y-up (Hotel Columns); default is Z-up CAD
const SRC = process.env.LACUNAE_SRC
if (!SRC || !file || !outDir || !name) {
  console.error('Usage: LACUNAE_SRC=<archive> node scripts/convert-3d.mjs "<project>/<file>.js" <out-dir> <name> [--up-y] [--metres]')
  process.exit(1)
}

const text = readFileSync(join(SRC, file), 'utf8')
// Two inputs: a legacy line file (`var coords=[...]`), or a three.js JSON (format 3) triangle/quad mesh,
// which is drawn as its face edges (so the line viewer and poster serve it: Hotel Columns).
let raw
if (/^\s*\{/.test(text)) {
  const mesh = JSON.parse(text)
  const V = mesh.vertices
  const F = mesh.faces
  raw = []
  const edge = (p, q) => raw.push(V[p * 3], V[p * 3 + 1], V[p * 3 + 2], V[q * 3], V[q * 3 + 1], V[q * 3 + 2])
  for (let i = 0; i < F.length; ) {
    const t = F[i++]
    const quad = t & 1
    const n = quad ? 4 : 3
    const ids = F.slice(i, i + n)
    i += n
    if (t & 2) i++ // material
    if (t & 4) i++ // face uv
    if (t & 8) i += n // vertex uvs
    if (t & 16) i++ // face normal
    if (t & 32) i += n // vertex normals
    if (t & 64) i++ // face colour
    if (t & 128) i += n // vertex colours
    for (let k = 0; k < n; k++) edge(ids[k], ids[(k + 1) % n])
  }
} else {
  const m = text.match(/var\s+coords\s*=\s*\[([\s\S]*?)\]/)
  if (!m) throw new Error(`no coords array in ${file}`)
  raw = m[1].split(',').map(Number).filter(Number.isFinite)
}
const nums = raw.slice(0, raw.length - (raw.length % 6)).map((v) => (metres ? v * 1000 : v)) // whole segments only, in mm

// Weld vertices at 1 mm, in source units (mm), before any transform.
const keyOf = (i) => `${Math.round(nums[i])},${Math.round(nums[i + 1])},${Math.round(nums[i + 2])}`
const vIndex = new Map()
const verts = [] // mm, Z-up
const vid = (i) => {
  const k = keyOf(i)
  let id = vIndex.get(k)
  if (id === undefined) {
    id = verts.length / 3
    vIndex.set(k, id)
    verts.push(nums[i], nums[i + 1], nums[i + 2])
  }
  return id
}
const segs = []
const seen = new Set()
let zeroLength = 0
let duplicate = 0
for (let i = 0; i < nums.length; i += 6) {
  const a = vid(i)
  const b = vid(i + 3)
  if (a === b) { zeroLength++; continue }
  const k = a < b ? `${a}|${b}` : `${b}|${a}`
  if (seen.has(k)) { duplicate++; continue }
  seen.add(k)
  segs.push(a, b)
}

// Y-up metres, centred.
const n = verts.length / 3
const pos = new Float64Array(verts.length)
const lo = [Infinity, Infinity, Infinity]
const hi = [-Infinity, -Infinity, -Infinity]
for (let v = 0; v < n; v++) {
  const p = upY ? [verts[v * 3] / 1000, verts[v * 3 + 1] / 1000, verts[v * 3 + 2] / 1000] : [verts[v * 3] / 1000, verts[v * 3 + 2] / 1000, -verts[v * 3 + 1] / 1000]
  for (let a = 0; a < 3; a++) {
    pos[v * 3 + a] = p[a]
    lo[a] = Math.min(lo[a], p[a])
    hi[a] = Math.max(hi[a], p[a])
  }
}
const centre = lo.map((v, a) => (v + hi[a]) / 2)
const min = lo.map((v, a) => v - centre[a])
const max = hi.map((v, a) => v - centre[a])
const span = max.map((v, a) => v - min[a] || 1)

// Quantise.
const q = new Uint16Array(n * 3)
let maxErr = 0
for (let v = 0; v < n; v++) for (let a = 0; a < 3; a++) {
  const t = (pos[v * 3 + a] - centre[a] - min[a]) / span[a]
  const u = Math.round(t * 65535)
  q[v * 3 + a] = u
  maxErr = Math.max(maxErr, Math.abs(min[a] + (u / 65535) * span[a] - (pos[v * 3 + a] - centre[a])))
}

const wide = n > 65535
const idx = wide ? new Uint32Array(segs) : new Uint16Array(segs)
const posBytes = q.byteLength
const pad = (4 - (posBytes % 4)) % 4
const out = new Uint8Array(posBytes + pad + idx.byteLength)
out.set(new Uint8Array(q.buffer), 0)
out.set(new Uint8Array(idx.buffer), posBytes + pad)

const r3 = (v) => Math.round(v * 1000) / 1000
const header = {
  format: 'lacunae-lines/1',
  source: basename(file), // file name only: no archive paths in the public repo
  units: 'm',
  up: 'y',
  vertices: n,
  segments: segs.length / 2,
  index: wide ? 'uint32' : 'uint16',
  indexOffset: posBytes + pad,
  min: min.map(r3),
  max: max.map(r3),
  radius: r3(Math.hypot(...span) / 2),
  precisionMm: Math.round(maxErr * 1e4) / 10,
  bytes: out.byteLength,
}

mkdirSync(outDir, { recursive: true })
writeFileSync(join(outDir, `${name}.bin`), out)
writeFileSync(join(outDir, `${name}.json`), JSON.stringify(header, null, 2) + '\n')
console.log(`${file}: ${nums.length / 6} source segments -> ${header.segments} (${zeroLength} zero-length, ${duplicate} duplicate dropped), ${n} vertices, ${(out.byteLength / 1024).toFixed(0)} KB (source ${(text.length / 1024).toFixed(0)} KB), precision ${header.precisionMm} mm, extent ${span.map((s) => s.toFixed(1)).join(' x ')} m`)
