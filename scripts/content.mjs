// Generates src/content/projects.json from the legacy archive (2.2).
//
//   LACUNAE_SRC=<archive> npm run content
//
// Inputs:  <archive>/<folder>/<folder>.txt (parsed by scripts/lib/parse-project-txt.mjs),
//          content/merge-map.json (which folders make which page), content/tag-map.json (keywords -> tags).
// Outputs: src/content/projects.json          structure only; committed (shape: src/content/types.ts)
//          content/legacy-copy.json           legacy prose + link labels per folder; gitignored, because
//                                             it can name clients (the 5.4 edit pass writes curated copy)
// Read-only on the archive. Fails (exit 1, nothing written) on: an unmapped keyword, a folder that is not
// accounted for exactly once, a bad slug or a missing size. A listed download that is not in the archive
// is reported, not fatal (the entry keeps `location: null`).
import { mkdirSync, writeFileSync } from 'node:fs'
import { readdir, readFile, stat } from 'node:fs/promises'
import { join } from 'node:path'
import { parseProjectTxt } from './lib/parse-project-txt.mjs'
import { linkFate } from './lib/link-policy.mjs'

const root = join(import.meta.dirname, '..')
const SRC = process.env.LACUNAE_SRC
if (!SRC) {
  console.error('Set LACUNAE_SRC to the legacy archive folder.')
  process.exit(1)
}
const json = async (p) => JSON.parse(await readFile(join(root, p), 'utf8'))
const exists = (p) => stat(p).then(() => true, () => false)

const mergeMap = await json('content/merge-map.json')
const tagMap = await json('content/tag-map.json')
const pubMap = await json('content/publications-map.json') // 2.6: default permission for hosted PDFs
// 2.5b link dispositions: both files are gitignored (they can name clients); absent = links pass through unresolved
const linkFixes = (await exists(join(root, 'content/link-fixes.json'))) ? await json('content/link-fixes.json') : {}
const linkAudit = new Map(((await exists(join(root, 'content/.link-audit.json'))) ? await json('content/.link-audit.json') : []).map((a) => [`${a.folder}#${a.i}`, a]))

const errors = []
const fail = (msg) => errors.push(msg)

// ---- parse every folder that has a project .txt
const parsed = new Map()
for (const e of (await readdir(SRC, { withFileTypes: true })).filter((e) => e.isDirectory())) {
  const file = join(SRC, e.name, `${e.name}.txt`)
  if (await exists(file)) parsed.set(e.name, parseProjectTxt(await readFile(file)))
}

// ---- every folder accounted for exactly once
const claimed = new Map()
const claim = (folder, by) => {
  if (!parsed.has(folder)) return fail(`merge-map: "${folder}" (${by}) has no project .txt in the archive`)
  if (claimed.has(folder)) fail(`merge-map: "${folder}" is in both "${claimed.get(folder)}" and "${by}"`)
  claimed.set(folder, by)
}
for (const p of mergeMap.projects) p.sources.forEach((f) => claim(f, p.slug))
for (const o of mergeMap.other) o.sources.forEach((f) => claim(f, o.id))
for (const f of mergeMap.dropped) claim(f, 'dropped')
for (const f of parsed.keys()) if (!claimed.has(f)) fail(`merge-map: folder "${f}" is not in any page, "other" or "dropped"`)

// ---- tags
const kebab = (s) => s.toLowerCase().replace(/#/g, '-sharp').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
const keyOf = (raw) => raw.toLowerCase().replace(/[\s_]+/g, '')
const tagsFor = (folders, add = []) => {
  const seen = new Map()
  const put = (group, name) => {
    if (!tagMap.groups[group]) return fail(`tag group "${group}" is not defined in tag-map.json`)
    seen.set(`${group}/${name}`, { group, name, slug: kebab(name) })
  }
  for (const f of folders)
    for (const raw of parsed.get(f)?.data.tags ?? []) {
      const m = tagMap.map[keyOf(raw)]
      if (m === undefined) fail(`tag-map: keyword "${raw}" (${f}) is not in the map`)
      else if (m) put(m[0], m[1])
    }
  for (const [group, name] of add) put(group, name)
  const order = Object.keys(tagMap.groups)
  return [...seen.values()].sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group) || a.name.localeCompare(b.name))
}

// ---- dead hosts: never in the public JSON as live links (CLAUDE.md hard rules); link-policy.mjs rewrites, holds or drops them
const DEAD_HOSTS = /(^|[./])(rolson\.org|lacunae\.io|clima-colombia\.org)(\/|$|:)/i
const droppedDead = []
const liveOnly = (entries, where) => entries.filter((m) => {
  const url = m.url ?? ''
  if (!DEAD_HOSTS.test(url)) return true
  droppedDead.push(`${where}: ${url}`)
  return false
})

// ---- media
const media3d = (entry) => {
  const sf = /sketchfab\.com\/models\/([0-9a-f]+)/i.exec(entry)
  if (sf) return { kind: 'sketchfab', id: sf[1] }
  if (!/^https?:/i.test(entry) && /\.html?$/i.test(entry)) return { kind: 'legacy-viewer', path: entry }
  return { kind: 'other', url: entry }
}
const mediaVideo = (entry) => {
  const yt = /(?:youtube(?:-nocookie)?\.com\/embed\/(?:v=)?|youtu\.be\/)([\w-]{6,})/i.exec(entry)
  return yt ? { kind: 'youtube', id: yt[1] } : { kind: 'other', url: entry }
}

// ---- helpers
const sourceRef = (folder) => {
  const d = parsed.get(folder).data
  const dead = d.mainImage && DEAD_HOSTS.test(d.mainImage)
  if (dead) droppedDead.push(`${folder}: main image ${d.mainImage}`)
  return { folder, year: d.date?.year ?? null, month: d.date?.month ?? null, place: d.place, mainImage: dead ? null : d.mainImage }
}
const yearsOf = (folders, label) => {
  const ys = folders.map((f) => parsed.get(f).data.date?.year).filter((y) => y != null)
  if (!ys.length) {
    fail(`${label}: no readable date in any source`)
    return [0, 0]
  }
  return [Math.min(...ys), Math.max(...ys)]
}
const placesOf = (folders) => [...new Set(folders.map((f) => parsed.get(f).data.place).filter(Boolean))]
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/

// ---- pages
const projects = []
const missingDownloads = []
const slugs = new Set()
for (const p of mergeMap.projects) {
  if (!SLUG.test(p.slug)) fail(`slug "${p.slug}" is not lowercase kebab-case`)
  if (slugs.has(p.slug)) fail(`slug "${p.slug}" appears twice`)
  slugs.add(p.slug)
  if (!p.zoom?.length) fail(`${p.slug}: no zoom entry (size)`)
  const zoom = (p.zoom ?? []).map((z) => ({
    title: z.title,
    size: z.m,
    basis: z.basis,
    place: z.place ?? null,
    year: yearsOf(z.sources ?? p.sources, `${p.slug} / ${z.title}`)[0],
  }))
  const downloads = []
  for (const f of p.sources) {
    for (const d of parsed.get(f).data.downloads) {
      const file = p.fileFixes?.[d.file] ?? d.file // legacy typos, fixed in merge-map.json
      // A download sits in its folder's DOWNLOADS, or in the shared downloads/publications.
      const where = (await exists(join(SRC, f, 'DOWNLOADS', file))) ? 'folder' : (await exists(join(SRC, 'downloads', 'publications', file))) ? 'publications' : null
      if (!where) missingDownloads.push(`${f}: "${file}" (${d.name})`)
      downloads.push({ name: d.name, file, source: f, location: where, permission: where ? (pubMap.permissions[file] ?? pubMap.defaultPermission) : 'unknown', openUrl: pubMap.openUrls?.[file] ?? null })
    }
  }
  projects.push({
    slug: p.slug,
    title: p.title,
    variant: p.variant,
    ...(p.consequence ? { consequence: p.consequence } : {}),
    hero: p.hero,
    years: yearsOf(p.sources, p.slug),
    places: placesOf(p.sources),
    zoom,
    size: Math.min(...zoom.map((z) => z.size)),
    tags: tagsFor(p.sources, p.addTags),
    sources: p.sources.map(sourceRef),
    media: {
      threeD: liveOnly(p.sources.flatMap((f) => parsed.get(f).data.threeD.map(media3d)), p.slug),
      videos: liveOnly(p.sources.flatMap((f) => parsed.get(f).data.videos.map(mediaVideo)), p.slug),
    },
    downloads,
  })
}
const other = mergeMap.other.map((o) => ({
  id: o.id,
  title: o.title,
  years: yearsOf(o.sources, o.id),
  places: placesOf(o.sources),
  sources: o.sources.map(sourceRef),
}))

// ---- tag-map hygiene: report keywords the archive no longer uses (not an error)
const used = new Set([...parsed.values()].flatMap((r) => r.data.tags.map(keyOf)))
const unusedKeys = Object.keys(tagMap.map).filter((k) => !used.has(k))

// ---- legacy copy sidecar (gitignored)
const legacyCopy = {}
for (const [folder, { data }] of parsed) {
  if (mergeMap.dropped.includes(folder)) continue
  legacyCopy[folder] = {
    shortDescription: data.shortDescription,
    description: data.description,
    iframeDescription: data.iframeDescription,
    // original order and URLs are kept (the audit indexes by position); `fate` and `href` say what the site does
    links: data.links.map((l, i) => {
      const link = { ...l, deadHost: DEAD_HOSTS.test(l.url) }
      return { ...link, ...linkFate(link, linkAudit.get(`${folder}#${i}`), linkFixes) }
    }),
  }
}

// Lineages: a line of work that runs through several pages (and may end in something off the site). Steps with a
// slug take their title and years from the page; they must be in date order and each page is in one lineage only.
const lineages = (mergeMap.lineages ?? []).map((l) => {
  let last = 0
  const steps = l.steps.map((st) => {
    if (!st.slug) return { label: st.label, years: st.years, role: st.role, links: st.links ?? [] }
    const pg = projects.find((x) => x.slug === st.slug)
    if (!pg) { fail(`lineage ${l.id}: no page "${st.slug}"`); return st }
    if (pg.years[0] < last) fail(`lineage ${l.id}: "${st.slug}" starts ${pg.years[0]}, before the step above it`)
    last = pg.years[0]
    return { slug: pg.slug, title: pg.title, years: pg.years, role: st.role }
  })
  return { id: l.id, title: l.title, steps }
})
const inLineage = new Map()
for (const l of lineages) for (const st of l.steps) if (st.slug) {
  if (inLineage.has(st.slug)) fail(`"${st.slug}" is in lineages "${inLineage.get(st.slug)}" and "${l.id}"`)
  inLineage.set(st.slug, l.id)
}

if (errors.length) {
  console.error(`content: ${errors.length} problem(s), nothing written:\n` + errors.map((e) => `  - ${e}`).join('\n'))
  process.exit(1)
}

const out = { generated: 'npm run content: do not edit', projects, lineages, other }
mkdirSync(join(root, 'src', 'content'), { recursive: true })
writeFileSync(join(root, 'src', 'content', 'projects.json'), JSON.stringify(out, null, 2) + '\n')
writeFileSync(join(root, 'content', 'legacy-copy.json'), JSON.stringify(legacyCopy, null, 2) + '\n')

const fates = {}
for (const c of Object.values(legacyCopy)) for (const l of c.links) fates[l.fate] = (fates[l.fate] ?? 0) + 1
console.log(`content: ${projects.length} pages, ${other.length} other-work items, ${mergeMap.dropped.length} dropped -> src/content/projects.json`)
console.log(`  tags: ${new Set(projects.flatMap((p) => p.tags.map((t) => t.slug))).size} distinct on pages; ${unusedKeys.length} tag-map keys unused by the archive`)
console.log(`  downloads: ${projects.reduce((n, p) => n + p.downloads.length, 0)} (permission "${pubMap.defaultPermission}" where the file exists)`)
if (missingDownloads.length) console.log(`  downloads listed but not in the archive (${missingDownloads.length}):\n    ${missingDownloads.join('\n    ')}`)
if (droppedDead.length) console.log(`  dead-host media/main images left out of projects.json (${droppedDead.length}):\n    ${droppedDead.join('\n    ')}`)
console.log(`  links (2.5b): ${Object.entries(fates).map(([k, v]) => `${v} ${k}`).join(', ')}${linkAudit.size ? '' : ' (no audit file: unresolved)'}`)
