// One row per zoom entry, joined to its page: what the index lists and the filters act on (3.3). A page with
// two entries (Free labs) has two rows and one page. Band is derived from size, never stored (ia.md).
import { projects } from './index'
import { bandOf, type BandId } from './bands'
import { LOG_MAX, LOG_MIN } from '../zoom/model'
import type { Project, Tag } from './types'

export interface Entry {
  slug: string
  /** zoom entry / index row name (Free labs keeps its two parts) */
  title: string
  year: number
  place: string | null
  band: BandId
  size: number
  measured: boolean
  variant: Project['variant']
  hero: Project['hero']
  tags: Tag[]
}

export const ENTRIES: Entry[] = projects.flatMap((p) =>
  p.zoom.map((z) => ({
    slug: p.slug,
    title: z.title,
    year: z.year,
    place: z.place,
    band: bandOf(z.size),
    size: z.size,
    measured: z.basis === 'model',
    variant: p.variant,
    hero: p.hero,
    tags: p.tags,
  })),
)

export const YEAR_MIN = Math.min(...ENTRIES.map((e) => e.year))
export const YEAR_MAX = Math.max(...ENTRIES.map((e) => e.year))

/** The tag filter groups (ia.md): query parameter, heading, and the tags used on two or more pages.
 *  The `fact` group is never a filter. Query values are tag slugs. */
export const FILTER_GROUPS = (
  [
    { param: 'does', group: 'does', name: 'What it does' },
    { param: 'building', group: 'building', name: 'Building type' },
    { param: 'with', group: 'builtWith', name: 'Built with' },
  ] as const
).map((g) => {
  const count = new Map<string, { name: string; slug: string; n: number }>()
  for (const p of projects)
    for (const t of p.tags.filter((t) => t.group === g.group)) count.set(t.slug, { name: t.name, slug: t.slug, n: (count.get(t.slug)?.n ?? 0) + 1 })
  return { ...g, tags: [...count.values()].filter((t) => t.n >= 2).sort((a, b) => a.name.localeCompare(b.name)) }
})

export type FilterParam = (typeof FILTER_GROUPS)[number]['param']

/** The frame that shows an entry well on the zoom (it about a third of the frame), as a `/#w=` link in metres. */
export function atScale(size: number) {
  const m = Math.min(10 ** LOG_MAX, Math.max(10 ** LOG_MIN, size / 0.35))
  return `/#w=${+m.toPrecision(3)}`
}
