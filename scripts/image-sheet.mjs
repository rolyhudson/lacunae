// Contact sheet for curating a page's images (2.4): every legacy image in the page's folders, numbered,
// with file name, size and dimensions, as a local HTML page you open in a browser.
//
//   LACUNAE_SRC=<archive> npm run images:sheet -- <slug>
//
// Output: .contact/<slug>/index.html + small thumbnails. Gitignored (client imagery is not published
// until 5.4). Read-only on the archive. Then add the chosen files to content/images.json.
import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises'
import { join, extname } from 'node:path'
import sharp from 'sharp'

const root = join(import.meta.dirname, '..')
const SRC = process.env.LACUNAE_SRC
const slug = process.argv[2]
if (!SRC || !slug) {
  console.error('Usage: LACUNAE_SRC=<archive> npm run images:sheet -- <slug>')
  process.exit(1)
}
const map = JSON.parse(await readFile(join(root, 'content', 'merge-map.json'), 'utf8'))
const page = map.projects.find((p) => p.slug === slug)
const folders = page ? page.sources : map.other.find((o) => o.id === slug)?.sources
if (!folders) {
  console.error(`No page or other-work item "${slug}" in merge-map.json`)
  process.exit(1)
}
const out = join(root, '.contact', slug)
await mkdir(out, { recursive: true })
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')

const cells = []
let n = 0
for (const f of folders) {
  let files = []
  try {
    files = (await readdir(join(SRC, f, 'IMG'), { withFileTypes: true })).filter((e) => e.isFile()).map((e) => e.name).sort()
  } catch {
    /* no IMG folder */
  }
  for (const name of files) {
    n++
    const path = join(SRC, f, 'IMG', name)
    const size = (await stat(path)).size
    const ext = extname(name).toLowerCase()
    let dims = ''
    let thumb = null
    try {
      const meta = await sharp(path).metadata()
      dims = `${meta.width}\u00d7${meta.height}`
      thumb = `t${n}.jpg`
      await sharp(path).rotate().resize({ width: 320, height: 240, fit: 'inside' }).flatten({ background: '#fff' }).jpeg({ quality: 70 }).toFile(join(out, thumb))
    } catch {
      dims = 'unreadable'
    }
    cells.push(
      `<figure><span class="n">${n}</span>${thumb ? `<img src="${thumb}" alt="">` : '<div class="x">no preview</div>'}<figcaption>${esc(`${f}/IMG/${name}`)}<br>${ext.slice(1)} &middot; ${dims} &middot; ${Math.round(size / 1024)} KB</figcaption></figure>`,
    )
  }
}
const html = `<!doctype html><meta charset="utf-8"><title>${esc(slug)}: contact sheet</title>
<style>body{font:13px/1.35 system-ui;margin:16px;background:#fff;color:#111}h1{font-size:16px}
main{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:14px}
figure{margin:0;position:relative;border:1px solid #ddd;padding:6px}img{width:100%;height:180px;object-fit:contain;background:#f4f4f4}
.x{height:180px;display:grid;place-items:center;background:#f4f4f4;color:#777}
.n{position:absolute;top:6px;left:6px;background:#111;color:#fff;padding:1px 6px;font:700 12px monospace}
figcaption{margin-top:6px;word-break:break-all;color:#444}</style>
<h1>${esc(slug)}: ${n} legacy images (folders: ${esc(folders.join(', '))})</h1><main>${cells.join('\n')}</main>`
await writeFile(join(out, 'index.html'), html)
console.log(`${n} images -> .contact/${slug}/index.html`)
