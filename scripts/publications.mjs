// 2.6 Publications: legacy publications.js -> src/content/publications.json, and the PDFs -> public/papers/.
//
//   LACUNAE_SRC=<archive> npm run publications     (run after npm run content)
//
// Inputs:  <archive>/publications.js, content/publications-map.json, src/content/projects.json (its downloads).
// Outputs: src/content/publications.json   committed (shape: src/content/types.ts)
//          public/papers/<file>.pdf         every PDF the site hosts: publications and project downloads
// Read-only on the archive. Never executes the legacy file as code beyond its own `publications.push(...)` lines.
import { copyFileSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { readdir, readFile, stat } from 'node:fs/promises'
import { join } from 'node:path'
import vm from 'node:vm'

const root = join(import.meta.dirname, '..')
const SRC = process.env.LACUNAE_SRC
if (!SRC) {
  console.error('Set LACUNAE_SRC to the legacy archive folder.')
  process.exit(1)
}
const json = async (p) => JSON.parse(await readFile(join(root, p), 'utf8'))
const exists = (p) => stat(p).then(() => true, () => false)
const map = await json('content/publications-map.json')
const content = await json('src/content/projects.json')

// ---- legacy list: only `publications.push({...})` lines are evaluated, in an empty sandbox
const legacySrc = (await readFile(join(SRC, 'publications.js'), 'utf8')).split(/\r?\n/).filter((l) => /^publications\.push\(/.test(l) || /^var publications/.test(l)).join('\n')
const sandbox = { publications: [] }
vm.runInNewContext(legacySrc, sandbox, { timeout: 1000 })
const legacy = sandbox.publications

// ---- where each PDF lives in the archive: shared downloads/publications, then any <folder>/DOWNLOADS
const index = new Map()
const addDir = async (dir) => {
  if (!(await exists(dir))) return
  for (const f of await readdir(dir)) if (/\.pdf$/i.test(f) && !index.has(f)) index.set(f, join(dir, f))
}
await addDir(join(SRC, 'downloads', 'publications'))
for (const e of (await readdir(SRC, { withFileTypes: true })).filter((e) => e.isDirectory())) await addDir(join(SRC, e.name, 'DOWNLOADS'))

const problems = []
const kebab = (s) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
const unq = (s) => s.replace(/\\"/g, '"')
const isUrl = (s) => /^https?:\/\//i.test(s)

// ---- entries
const fixCitation = (t) => (map.citationFixes ?? []).reduce((x, f) => x.replace(f.from, f.to), t) // volume(issue) typos, checked against the PDFs and Crossref
const raw = [...legacy.map((p) => ({ ...p, text: fixCitation(unq(p.text)) })), ...map.extra.map((e) => ({ ...e }))]
const ids = new Set()
const publications = raw.map((p) => {
  const year = p.year ?? Number(/\b((?:19|20)\d\d)\b/.exec(p.text)?.[1])
  let title = map.titles[p.text] ?? p.title ?? /\b(?:19|20)\d\d\.?\s+(.+?)[.?](?:\s|$)/.exec(p.text)?.[1] ?? null
  // venue tails the legacy text glues onto a title: ", SIMAUD 2015 [..."
  if (title) title = title.replace(/\s*\[.*$/, '').replace(/,\s*[A-Za-z]+\s*\d{4}\b.*$/, '')
  if (!year) problems.push(`no year: ${p.text.slice(0, 60)}`)
  if (!title) problems.push(`no title: ${p.text.slice(0, 60)}`)
  const base = kebab(`${title ?? p.text}`.split(/\s+/).slice(0, 6).join(' ')) + '-' + year
  let id = base
  for (let n = 2; ids.has(id); n++) id = `${base}-v${n}`
  ids.add(id)

  // the legacy `file` is a local PDF name, a papers.cumincad.org link (an open copy), or empty
  const key = (p.file ?? '').trim()
  const openUrl = map.openUrls?.[id] ?? (isUrl(key) ? key : null)
  const fileName = map.files[key] ?? (key && !isUrl(key) ? key : null)
  let pdf = null
  const permission = map.permissions[id] ?? (fileName && map.permissions[fileName]) ?? map.defaultPermission
  if (fileName && !map.noHost?.includes(id) && permission !== 'link-only') {
    const from = index.get(fileName)
    if (!from) problems.push(`PDF not in the archive: "${fileName}" (${id})`)
    else pdf = { file: fileName, from, kb: Math.round(statSync(from).size / 1024), permission }
  }
  return { id, type: p.type, year, title, citation: p.text, pdf, openUrl, ...(p.needsCheck ? { needsCheck: p.needsCheck } : {}) }
})

// ---- every hosted PDF: the publications' plus the project downloads that exist
const hosted = new Map()
for (const p of publications) if (p.pdf) hosted.set(p.pdf.file, p.pdf.from)
for (const pr of content.projects) for (const d of pr.downloads) if (d.location && d.permission !== 'link-only') {
  const from = index.get(d.file)
  if (!from) problems.push(`download not found: "${d.file}" (${pr.slug})`)
  else hosted.set(d.file, from)
}
if (problems.length) {
  console.error(`publications: ${problems.length} problem(s), nothing written:\n` + problems.map((e) => `  - ${e}`).join('\n'))
  process.exit(1)
}

const outDir = join(root, 'public', 'papers')
mkdirSync(outDir, { recursive: true })
for (const f of readdirSync(outDir)) if (!hosted.has(f)) { rmSync(join(outDir, f)); console.log(`  removed stale public/papers/${f}`) }
let bytes = 0
for (const [file, from] of hosted) {
  copyFileSync(from, join(outDir, file))
  bytes += statSync(from).size
}

const order = ['PhD Thesis', 'Articles in Refereed Publications', 'Book Chapters', 'Peer Reviewed Conference Papers', 'Review Article', 'Technical Papers']
const out = {
  generated: 'npm run publications: do not edit',
  publications: publications
    .map(({ pdf, ...rest }) => ({ ...rest, pdf: pdf && { file: pdf.file, kb: pdf.kb, permission: pdf.permission } }))
    .sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type) || b.year - a.year),
}
writeFileSync(join(root, 'src', 'content', 'publications.json'), JSON.stringify(out, null, 2) + '\n')

const n = (f) => out.publications.filter(f).length
console.log(`publications: ${out.publications.length} entries (${n((p) => p.pdf)} hosted PDF, ${n((p) => !p.pdf && p.openUrl)} open link only, ${n((p) => !p.pdf && !p.openUrl)} citation only) -> src/content/publications.json`)
console.log(`  public/papers: ${hosted.size} PDFs, ${(bytes / 1048576).toFixed(1)} MB`)
for (const p of out.publications) if (p.needsCheck) console.log(`  check: ${p.id}: ${p.needsCheck}`)
