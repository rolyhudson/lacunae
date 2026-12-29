// 2.5 Link audit: checks every legacy link live and writes docs/link-audit.md.
//   npm run links:audit        (needs outbound network; reads content/legacy-copy.json, gitignored)
// Dead-host links (rolson.org, lacunae.io, clima-colombia.org) are never fetched: they are listed for a rewrite or a drop.
// The report is committed to a public repo, so it carries page folder, host and verdict only: no link labels,
// no URL paths (both can name clients). Full detail stays in the gitignored content/.link-audit.json.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const sidecar = join(root, 'content', 'legacy-copy.json')
if (!existsSync(sidecar)) {
  console.error('content/legacy-copy.json is missing. Run: LACUNAE_SRC=<archive> npm run content')
  process.exit(1)
}
const legacy = JSON.parse(readFileSync(sidecar, 'utf8'))
const UA = 'Mozilla/5.0 (compatible; lacunae-link-audit/1.0)'
const TIMEOUT = 30000
const CONCURRENCY = 8

// ---- collect
const items = []
for (const [folder, c] of Object.entries(legacy))
  c.links.forEach((l, i) => items.push({ folder, i, raw: (l.url ?? '').trim(), deadHost: !!l.deadHost }))

const normalise = (raw) => {
  if (!raw) return { kind: 'empty' }
  if (/^https?:\/\//i.test(raw)) return { kind: 'ok', url: raw }
  if (/^[\w-]+(\.[\w-]+)+(\/|$)/.test(raw) && !/\.html?$/i.test(raw.split('/')[0])) return { kind: 'noscheme', url: 'https://' + raw }
  return { kind: 'local', url: raw } // e.g. "Free lab 1.html": a legacy viewer page, not an external link
}

// ---- fetch
const attempt = async (url, method) => {
  const ctl = new AbortController()
  const t = setTimeout(() => ctl.abort(), TIMEOUT)
  try {
    const r = await fetch(url, { method, redirect: 'follow', signal: ctl.signal, headers: { 'user-agent': UA, accept: 'text/html,*/*' } })
    await r.body?.cancel()
    return { status: r.status, final: r.url }
  } catch (e) {
    return { error: e.cause?.code ?? e.name }
  } finally {
    clearTimeout(t)
  }
}
const check = async (url) => {
  let r = await attempt(url, 'HEAD')
  if (r.error || r.status >= 400) r = await attempt(url, 'GET') // many servers refuse HEAD
  if (r.error === 'AbortError' || r.error === 'UND_ERR_CONNECT_TIMEOUT') r = await attempt(url, 'GET') // slow hosts get one more go
  return r
}

const hostOf = (u) => { try { return new URL(u).host } catch { return '(unparsed)' } }
const verdictOf = (r, url) => {
  if (r.error) return { v: 'unreachable', note: r.error }
  const moved = hostOf(r.final).replace(/^www\./, '') !== hostOf(url).replace(/^www\./, '')
  if (r.status >= 200 && r.status < 300) return moved ? { v: 'redirected', note: `lands on ${hostOf(r.final)}` } : { v: 'ok', note: String(r.status) }
  if (r.status === 401 || r.status === 403 || r.status === 429) return { v: 'blocked', note: `${r.status}: check by hand` }
  return { v: 'broken', note: String(r.status) }
}

const queue = items.filter((x) => !x.deadHost)
const work = async () => {
  while (queue.length) {
    const it = queue.shift()
    const n = normalise(it.raw)
    it.kind = n.kind
    if (n.kind === 'empty') { it.v = 'empty'; it.note = 'no URL'; continue }
    if (n.kind === 'local') { it.v = 'local'; it.note = 'legacy viewer page, not external'; continue }
    it.target = n.url
    const r = await check(n.url)
    Object.assign(it, verdictOf(r, n.url), { final: r.final })
    if (n.kind === 'noscheme') it.note += '; no scheme in the legacy data (would be a relative link)'
  }
}
await Promise.all(Array.from({ length: CONCURRENCY }, work))
for (const it of items.filter((x) => x.deadHost)) { it.v = 'dead-host'; it.note = 'not fetched; rewrite or drop'; it.target = it.raw }

// ---- report
const order = ['broken', 'unreachable', 'dead-host', 'empty', 'blocked', 'redirected', 'local', 'ok']
const count = (v) => items.filter((x) => x.v === v).length
const act = { 'dead-host': 'rewrite or drop', empty: 'drop', broken: 'find replacement or drop', unreachable: 'retry by hand, else drop', blocked: 'check in a browser', redirected: 'update to the final host' }
const today = new Date().toISOString().slice(0, 10)
let md = `# Link audit (2.5)\n\nRun ${today} by \`npm run links:audit\` over ${items.length} legacy links in ${Object.keys(legacy).length} folders.\n`
md += `Dead hosts (rolson.org, lacunae.io, clima-colombia.org) are not fetched. Link labels and URL paths are left out on purpose (they can name clients); the full detail is in the gitignored \`content/.link-audit.json\`.\n\n`
md += `| Verdict | Count | Action |\n|---|---|---|\n` + order.map((v) => `| ${v} | ${count(v)} | ${act[v] ?? 'none'} |`).join('\n') + '\n\n'
md += `## Needs action\n\n| Folder | # | Host | Verdict | Note |\n|---|---|---|---|---|\n`
const todo = items.filter((x) => !['ok', 'local'].includes(x.v)).sort((a, b) => order.indexOf(a.v) - order.indexOf(b.v) || a.folder.localeCompare(b.folder))
md += todo.map((x) => `| ${x.folder} | ${x.i + 1} | ${x.target ? hostOf(x.target) : '(none)'} | ${x.v} | ${x.note} |`).join('\n') + '\n'
writeFileSync(join(root, 'docs', 'link-audit.md'), md)
writeFileSync(join(root, 'content', '.link-audit.json'), JSON.stringify(items, null, 1))
console.log(order.map((v) => `${v} ${count(v)}`).join(' · '))
