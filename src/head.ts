// 3.6 Head per route: the title, description and robots hint for a path below the base. One function, two
// callers: the prerenderer writes it into each page's static <head> (what crawlers and link previews read),
// and the Shell applies it on client navigation (so the tab title follows the page, which it never did before).
import { projectBySlug } from './content'
import { PAGE_COPY } from './content/pages'
import type { Project } from './content'

export interface Head {
  title: string
  description: string
  /** keep out of search indexes (the 404 page) */
  noindex?: boolean
}

const SITE = 'Lacunae'
const STATEMENT =
  'Software that shows architects and engineers what a design decision does, from a façade panel to a country’s climate.'

const years = ([a, b]: [number, number]) => (a === b ? `${a}` : `${a}\u2013${b}`)

/** Lede, else the consequence line, else a plain factual line built from the data (never legacy prose). */
function describeProject(p: Project): string {
  const written = PAGE_COPY[p.slug]?.lede ?? p.consequence
  if (written) return written
  const does = p.tags.filter((t) => t.group === 'does').map((t) => t.name.toLowerCase())
  const what = does.length ? `: ${does.slice(0, 3).join(', ')}` : ''
  return `${p.title}, ${years(p.years)}. A Lacunae project in architecture, engineering and computational design${what}.`
}

const NOT_FOUND: Head = { title: `Not found \u00b7 ${SITE}`, description: 'Nothing lives at this address.', noindex: true }

export function headFor(path: string): Head {
  const p = path.replace(/\/+$/, '') || '/'
  const slug = /^\/projects\/([^/]+)$/.exec(p)?.[1]
  if (slug) {
    const project = projectBySlug(slug)
    return project ? { title: `${project.title} \u00b7 ${SITE}`, description: describeProject(project) } : NOT_FOUND
  }
  switch (p) {
    case '/':
      return { title: SITE, description: STATEMENT }
    case '/projects':
      return { title: `Projects \u00b7 ${SITE}`, description: 'Every project, by the size of what it acts on: from a component to a country. Filter by what it does, the building type and the tools.' }
    case '/publications':
      return { title: `Publications \u00b7 ${SITE}`, description: 'Papers, articles and a thesis on parametric design, stadium seating, façade fabrication and climate data, 2006\u20132019.' }
    case '/other-work':
      return { title: `Other work \u00b7 ${SITE}`, description: 'Smaller pieces from the Lacunae archive: one sentence and one image each.' }
    case '/about':
      return { title: `About \u00b7 ${SITE}`, description: 'Lacunae: software architecture, systems engineering and computational design for architecture, engineering and construction, 2006\u20132019.' }
    default:
      return NOT_FOUND
  }
}
