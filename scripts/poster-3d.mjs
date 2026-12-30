// Renders a poster for a converted line model, from the same camera maths the viewer uses
// (src/viewer/lines.ts), so the poster is the viewer's first frame. No browser needed.
//
//   node scripts/poster-3d.mjs <dir> <name> [--az 35] [--el 28] [--fov 35] [--fit 0.9] [--w 1600] [--h 900] [--step 1]
//
// Writes <dir>/<name>.poster.webp: an alpha mask (line coverage), coloured on the page with
// CSS `mask-image` and the ink token, so one file serves light and dark mode. Also writes the
// view and the poster file name into <dir>/<name>.json.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import sharp from 'sharp'
import * as THREE from 'three'
import { cameraFor, decodeLines } from '../src/viewer/lines.ts'

const [dir, name, ...rest] = process.argv.slice(2)
if (!dir || !name) {
  console.error('Usage: node scripts/poster-3d.mjs <dir> <name> [--az] [--el] [--fov] [--fit] [--w] [--h] [--step]')
  process.exit(1)
}
const opt = { az: 30, el: 24, fov: 35, fit: 0.9, w: 1600, h: 900 } // fit: share of the frame the drawing fills
for (let i = 0; i < rest.length; i += 2) opt[rest[i].replace(/^--/, '')] = Number(rest[i + 1])

const headerPath = join(dir, `${name}.json`)
const header = JSON.parse(readFileSync(headerPath, 'utf8'))
const bin = readFileSync(join(dir, `${name}.bin`))
const buf = bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength)
const W = opt.w
const H = opt.h
const v = new THREE.Vector3()
let n, world, idx
if (header.format === 'lacunae-steps/1') {
  // A step file (scripts/convert-steps.mjs): the poster draws one step (--step N, default 1), unwelded.
  const st = header.steps[(opt.step ?? 1) - 1]
  const q = new Uint16Array(buf, st.at.segments, st.segments * 6)
  n = st.segments * 2
  world = new Float32Array(n * 3)
  for (let i = 0; i < n * 3; i++) world[i] = header.min[i % 3] + (q[i] / 65535) * (header.max[i % 3] - header.min[i % 3])
  idx = Uint32Array.from({ length: n }, (_, i) => i)
} else {
  const { geometry, toMetres } = decodeLines(header, buf)
  const pos = geometry.getAttribute('position')
  n = pos.count
  world = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) v.fromBufferAttribute(pos, i).applyMatrix4(toMetres).toArray(world, i * 3)
  idx = geometry.getIndex().array
}

// Auto-frame: perspective makes the near side bigger, so centring on the bounding box leaves the
// drawing low. Centre the projected drawing and fill FILL of the frame, a few passes to settle.
const FILL = opt.fit
const view = { azimuth: opt.az, elevation: opt.el, fov: opt.fov, aspect: W / H, fit: 1, target: [0, 0, 0] }
let cam
for (let pass = 0; pass < 6; pass++) {
  cam = cameraFor(header, view)
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity
  for (let i = 0; i < n; i++) {
    v.fromArray(world, i * 3).project(cam)
    x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y)
  }
  const dist = cam.position.distanceTo(new THREE.Vector3(...view.target))
  const halfH = dist * Math.tan(THREE.MathUtils.degToRad(view.fov) / 2)
  const right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0)
  const up = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1)
  const t = new THREE.Vector3(...view.target)
    .addScaledVector(right, ((x0 + x1) / 2) * halfH * view.aspect)
    .addScaledVector(up, ((y0 + y1) / 2) * halfH)
  view.target = t.toArray().map((c) => Math.round(c * 100) / 100)
  view.fit = Math.round(view.fit * (Math.max((x1 - x0) / 2, (y1 - y0) / 2) / FILL) * 1000) / 1000
}
cam = cameraFor(header, view)

// Project every vertex once.
const sx = new Float32Array(n)
const sy = new Float32Array(n)
const ok = new Uint8Array(n)
for (let i = 0; i < n; i++) {
  v.fromArray(world, i * 3).project(cam)
  sx[i] = ((v.x + 1) / 2) * W
  sy[i] = ((1 - v.y) / 2) * H
  ok[i] = v.z > -1 && v.z < 1 ? 1 : 0
}

// Antialiased lines (Xiaolin Wu), coverage summed with a soft cap so dense areas read as tone, not a blob.
const cov = new Float32Array(W * H)
const ALPHA = 0.55
const plot = (x, y, c) => {
  if (x < 0 || y < 0 || x >= W || y >= H) return
  const k = y * W + x
  cov[k] += c * ALPHA * (1 - cov[k]) // "over" compositing
}
const fpart = (x) => x - Math.floor(x)
function line(x0, y0, x1, y1) {
  const steep = Math.abs(y1 - y0) > Math.abs(x1 - x0)
  if (steep) [x0, y0, x1, y1] = [y0, x0, y1, x1]
  if (x0 > x1) [x0, x1, y0, y1] = [x1, x0, y1, y0]
  const dx = x1 - x0
  const grad = dx === 0 ? 1 : (y1 - y0) / dx
  let y = y0 + grad * (Math.round(x0) - x0)
  for (let x = Math.round(x0); x <= Math.round(x1); x++) {
    const yi = Math.floor(y)
    const f = fpart(y)
    if (steep) { plot(yi, x, 1 - f); plot(yi + 1, x, f) } else { plot(x, yi, 1 - f); plot(x, yi + 1, f) }
    y += grad
  }
}
for (let s = 0; s < idx.length; s += 2) {
  const a = idx[s]
  const b = idx[s + 1]
  if (ok[a] && ok[b]) line(sx[a], sy[a], sx[b], sy[b])
}

const rgba = Buffer.alloc(W * H * 4)
for (let k = 0; k < W * H; k++) rgba[k * 4 + 3] = Math.round(Math.min(1, cov[k]) * 255)
const file = `${name}.poster.webp`
await sharp(rgba, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 80, alphaQuality: 70, effort: 6 }).toFile(join(dir, file))

header.view = view
header.poster = file
writeFileSync(headerPath, JSON.stringify(header, null, 2) + '\n')
const kb = Math.round(readFileSync(join(dir, file)).length / 1024)
console.log(`${file}: ${W} x ${H}, ${kb} KB; view az ${view.azimuth} el ${view.elevation} fov ${view.fov} fit ${view.fit} target ${view.target}`)
