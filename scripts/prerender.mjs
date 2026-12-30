// 3.1 Prerender: writes a static HTML file per route into dist/, plus 404.html, sitemap.xml and robots.txt.
//
//   npm run build        (runs: tsc -b, vite build, vite build --ssr, then this)
//
// Why a script and not a framework: the router is already a data router, and react-router ships the
// static handler for exactly this. One dependency fewer, and the base path, hydration and 404 behave as
// written here. Each page is the shell dist/index.html with #root filled, a real <title>, and the
// router's hydration data in <head>; main.tsx then hydrates it (no flash, no layout shift).
//
// GitHub Pages serves dist/projects/x/index.html at /projects/x/, and dist/404.html (the real not-found
// page, not an SPA shell) for anything else.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = join(import.meta.dirname, '..')
const dist = join(root, 'dist')
const base = process.env.VITE_BASE ?? '/lacunae/'
const origin = (process.env.SITE_URL ?? 'https://rolyhudson.github.io').replace(/\/$/, '')

const { render, staticPaths } = await import(pathToFileURL(join(root, 'dist-ssr', 'entry-server.js')).href)
const slugs = JSON.parse(readFileSync(join(root, 'src', 'content', 'projects.json'), 'utf8')).projects.map((p) => p.slug)
const paths = staticPaths(slugs)

const template = readFileSync(join(dist, 'index.html'), 'utf8')
const SLOT = '<div id="root"></div>'
const TITLE = /<title>[^<]*<\/title>/
if (!template.includes(SLOT) || !TITLE.test(template)) {
  console.error(`prerender: dist/index.html lacks "${SLOT}" or a <title>; the shell changed`)
  process.exit(1)
}
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
const loc = (path) => origin + base.replace(/\/$/, '') + (path === '/' ? '/' : path + '/')
// 3.6: description, canonical, Open Graph, Twitter card and robots. No og:image yet: images stay
// unpublished until the 5.4 review, so link previews are text only.
const tags = ({ title, description, noindex }, path) =>
  [
    `<meta name="description" content="${esc(description)}" />`,
    noindex ? '<meta name="robots" content="noindex" />' : `<link rel="canonical" href="${loc(path)}" />`,
    '<meta property="og:site_name" content="Lacunae" />',
    '<meta property="og:type" content="website" />',
    `<meta property="og:title" content="${esc(title)}" />`,
    `<meta property="og:description" content="${esc(description)}" />`,
    noindex ? '' : `<meta property="og:url" content="${loc(path)}" />`,
    '<meta name="twitter:card" content="summary" />',
  ]
    .filter(Boolean)
    .join('\n    ')
const page = ({ html, hydration, head }, path) =>
  template
    .replace(TITLE, () => `<title>${esc(head.title)}</title>\n    ${tags(head, path)}`)
    .replace('</head>', () => `<script>window.__HYDRATION__=${JSON.stringify(hydration).replace(/</g, '\\u003c')}</script></head>`)
    .replace(SLOT, () => `<div id="root">${html}</div>`)
const write = (file, text) => {
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, text)
}

for (const path of paths) write(path === '/' ? join(dist, 'index.html') : join(dist, path, 'index.html'), page(await render(path, base), path))
write(join(dist, '404.html'), page(await render('/not-found', base), '/not-found'))

write(join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `  <url><loc>${loc(p)}</loc></url>`).join('\n')}\n</urlset>\n`)
write(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${origin}${base.replace(/\/$/, '')}/sitemap.xml\n`)

console.log(`prerender: ${paths.length} pages + 404.html + sitemap.xml + robots.txt -> dist/ (base ${base})`)
