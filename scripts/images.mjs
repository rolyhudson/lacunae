// Image optimiser (2.4). Builds the web images for the pages from a curated list.
//
//   LACUNAE_SRC=<archive> npm run images [-- <slug> ...] [--force]
//
// Input:   content/images.json   curation, edited by hand: per page slug (or `other/<id>` for an Other work item) an ordered list of
//          { src, id?, alt, caption? }. `src` is relative to LACUNAE_SRC. The FIRST image is the page's
//          lead image. Alt text is required; at most 12 per page (CLAUDE.md definition of done).
// Output:  public/img/<slug>/<id>.webp          full size, longest side <= 1600 px
//          public/img/<slug>/<id>.thumb.webp    480 x 360 crop (index and gallery)
//          SVGs are copied as they are (line drawings stay crisp); animated GIFs become still WebP
//          (first frame) and are flagged `animated` so the page can offer a pause/click-to-play later.
//          src/content/images.json              manifest (dimensions, alt, caption, kB); committed
// An SVG entry may set `simplify: true` (svgo, 1 decimal: for CAD exports with thousands of hairlines) and/or `paper: false` to leave out the white ground every SVG gets by default.
// A list entry may instead give `compose: [src, ...]` (with an explicit id): the sources are tiled 2 columns wide
//          into one image (for step-by-step screen grabs that read better as a single figure). Always rebuilt.
// Read-only on the archive. public/img/ is gitignored until the 5.4 imagery review clears client images.
import { copyFile, mkdir, readFile, stat, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import sharp from 'sharp'
import { optimize } from 'svgo'

const root = join(import.meta.dirname, '..')
const SRC = process.env.LACUNAE_SRC
if (!SRC) {
  console.error('Set LACUNAE_SRC to the legacy archive folder.')
  process.exit(1)
}
const args = process.argv.slice(2)
const force = args.includes('--force')
const only = args.filter((a) => !a.startsWith('--'))

const MAX_PER_PAGE = 12
const FULL = { px: 1600, quality: 78 }
const THUMB = { w: 480, h: 360, quality: 66 }
const SVG_WARN_KB = 300

const curation = JSON.parse(await readFile(join(root, 'content', 'images.json'), 'utf8'))
const content = JSON.parse(await readFile(join(root, 'src', 'content', 'projects.json'), 'utf8'))
const pages = new Set([...content.projects.map((p) => p.slug), ...content.other.map((o) => `other/${o.id}`)])

const manifestPath = join(root, 'src', 'content', 'images.json')
let manifest = {}
try {
  manifest = JSON.parse(await readFile(manifestPath, 'utf8')).pages ?? {}
} catch {
  /* first run */
}

// Every SVG gets a white ground behind it (`paper: false` on the entry opts out): most legacy drawings have a transparent
// background, so their black lines vanished on the dark lightbox and the grey tiles. The drawing's own colours are untouched.
const paperSvg = (text) => text.replace(/<svg\b([^>]*)>/, (_, attrs) => `<svg${attrs}><rect width="100%" height="100%" fill="#ffffff"/>`)

const errors = []
const idOf = (file) =>
  file.split('/').pop().replace(/\.[^.]+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
const mtime = (p) => stat(p).then((s) => s.mtimeMs, () => 0)

for (const [slug, list] of Object.entries(curation.pages)) {
  if (!pages.has(slug)) errors.push(`images.json: "${slug}" is not a page in projects.json`)
  if (list.length > MAX_PER_PAGE) errors.push(`${slug}: ${list.length} images, the limit is ${MAX_PER_PAGE}`)
  const ids = new Set()
  for (const [i, img] of list.entries()) {
    const id = img.id ?? idOf(img.src)
    if (ids.has(id)) errors.push(`${slug}: duplicate image id "${id}"`)
    ids.add(id)
    if (!img.alt?.trim()) errors.push(`${slug} #${i + 1} (${img.src}): alt text is required`)
  }
}
if (errors.length) {
  console.error(`images: ${errors.length} problem(s), nothing built:\n` + errors.map((e) => `  - ${e}`).join('\n'))
  process.exit(1)
}

let built = 0
let skipped = 0
let totalKb = 0
for (const [slug, list] of Object.entries(curation.pages)) {
  if (only.length && !only.includes(slug)) continue
  const outDir = join(root, 'public', 'img', slug)
  await mkdir(outDir, { recursive: true })
  const entries = []
  for (const img of list) {
    const id = img.id ?? idOf(img.src)
    const tiles = img.compose?.map((t) => join(SRC, t))
    const from = tiles ? tiles[0] : join(SRC, img.src)
    if (!(await mtime(from))) {
      errors.push(`${slug}: source image not found: ${img.src}`)
      continue
    }
    // An SVG that only wraps a linked raster (Illustrator export, <image href="x.jpeg">) cannot load its file when used as an <img>, so it is rasterised like a photo.
    const wrapsRaster = /\.svg$/i.test(img.src) && /<image\b[^>]*href="(?!data:)/i.test(await readFile(from, 'utf8'))
    const isSvg = /\.svg$/i.test(img.src) && !wrapsRaster
    const fullName = isSvg ? `${id}.svg` : `${id}.webp`
    const thumbName = `${id}.thumb.webp`
    const prev = manifest[slug]?.find((e) => e.id === id)
    const fresh =
      !tiles && !force && prev && (await mtime(join(outDir, fullName))) > (await mtime(from)) && (isSvg || (await mtime(join(outDir, thumbName))) > 0)

    let e
    if (fresh) {
      e = { ...prev, alt: img.alt, caption: img.caption ?? null }
      skipped++
    } else if (isSvg) {
      if (img.paper !== false || img.simplify) {
        let text = await readFile(from, 'utf8')
        if (img.simplify) text = optimize(text, { multipass: true, floatPrecision: 1 }).data
        await writeFile(join(outDir, fullName), img.paper !== false ? paperSvg(text) : text)
      } else await copyFile(from, join(outDir, fullName))
      const kb = Math.round((await stat(join(outDir, fullName))).size / 1024)
      if (kb > SVG_WARN_KB) console.warn(`  ! ${slug}/${fullName} is ${kb} KB; consider rasterising or simplifying`)
      const meta = await sharp(from).metadata() // SVG intrinsic size
      e = { id, file: fullName, w: meta.width ?? 0, h: meta.height ?? 0, thumb: null, kb, alt: img.alt, caption: img.caption ?? null, animated: false }
      built++
    } else {
      let input = from
      if (tiles) {
        const bufs = await Promise.all(tiles.map((t) => sharp(t).rotate().toBuffer()))
        const ms = await Promise.all(bufs.map((b) => sharp(b).metadata()))
        const cw = Math.max(...ms.map((m) => m.width)), ch = Math.max(...ms.map((m) => m.height)), gap = 8
        const rows = Math.ceil(bufs.length / 2)
        input = await sharp({ create: { width: cw * 2 + gap, height: ch * rows + gap * (rows - 1), channels: 3, background: '#ffffff' } })
          .composite(bufs.map((input, i) => ({ input, left: (i % 2) * (cw + gap), top: Math.floor(i / 2) * (ch + gap) })))
          .png().toBuffer()
      }
      const base = sharp(input, { animated: false, ...(wrapsRaster ? { density: 192 } : {}) }).rotate()
      const meta = await sharp(input, wrapsRaster ? { density: 192 } : {}).metadata()
      const full = await base.clone().resize({ width: FULL.px, height: FULL.px, fit: 'inside', withoutEnlargement: true }).webp({ quality: FULL.quality }).toFile(join(outDir, fullName))
      const thumb = await base.clone().resize({ width: THUMB.w, height: THUMB.h, fit: 'cover', withoutEnlargement: true }).webp({ quality: THUMB.quality }).toFile(join(outDir, thumbName))
      e = {
        id,
        file: fullName,
        w: full.width,
        h: full.height,
        thumb: { file: thumbName, w: thumb.width, h: thumb.height },
        kb: Math.round((full.size + thumb.size) / 1024),
        alt: img.alt,
        caption: img.caption ?? null,
        animated: (meta.pages ?? 1) > 1,
      }
      built++
    }
    totalKb += e.kb
    entries.push(e)
  }
  manifest[slug] = entries
  console.log(`${slug.padEnd(32)} ${String(entries.length).padStart(2)} images`)
}
// drop manifest pages that are no longer curated
for (const slug of Object.keys(manifest)) if (!curation.pages[slug]) delete manifest[slug]

if (errors.length) {
  console.error(`images: ${errors.length} problem(s):\n` + errors.map((e) => `  - ${e}`).join('\n'))
  process.exit(1)
}
await writeFile(manifestPath, JSON.stringify({ generated: 'npm run images: do not edit', pages: manifest }, null, 2) + '\n')
console.log(`\nimages: ${built} built, ${skipped} unchanged, ${(totalKb / 1024).toFixed(1)} MB output this run -> src/content/images.json`)
