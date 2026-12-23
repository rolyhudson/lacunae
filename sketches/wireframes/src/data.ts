// Wireframe data: the sketch project list (titles, years, places, bands) joined to the reviewed sizes and the
// approved slugs (docs/design/ia.md). Stand-in for src/content/projects.json until the 2.2 pipeline exists.

import { BANDS, BAND_FROM, PROJECTS, type BandId } from '../../plausible/src/projects'
import { SIZES, fmtSize } from '../../unreasonable/src/sizes'

export { BANDS, fmtSize, type BandId }

/** Page variant follows the data, not the URL (ia.md). */
export type Variant = 'consequence' | 'object' | 'link-out'

export interface WfProject {
  slug: string
  /** zoom entry / index row name: Free labs keeps its two parts here */
  title: string
  /** project page name (one page per slug) */
  page: string
  year: number
  place: string
  band: BandId
  size: number
  measured: boolean
  variant: Variant
  /** object pages: lead with a 3D model or an image */
  hero: 'model' | 'image'
  /** display heading: states the consequence where one is written, else the project name */
  heading: string
  /** the archive holds data that could make this a consequence page later */
  couldShow: boolean
}

const SLUG: Record<string, string> = {
  'Lansdowne Road Stadium': 'lansdowne-road',
  'Forest Green Rovers Stadium': 'forest-green-rovers',
  'Seating Bowl Generator': 'seating-bowl-generator',
  SeatView: 'seatview',
  TORO: 'toro',
  'Stadium seating design tool': 'stadium-tools',
  'Racetrack design tool': 'racetrack-design-tool',
  SG50: 'sg50',
  'Singapore Domes': 'singapore-domes',
  'Hotel Columns': 'hotel-columns',
  'Daegu Library': 'daegu-library',
  'Folded sheet-metal facades (SQ_85)': 'sheet-metal-facades',
  'Towers: Blackfriars, Gazprom, Moscow': 'towers',
  'Miami Shade': 'miami-shade',
  'Chicago Kiosk': 'chicago-kiosk',
  'Lost City': 'lost-city',
  'SmartGeometry ceramics': 'smartgeometry-troy',
  'Free labs 1 and 2': 'free-labs',
  'Free lab 3': 'free-labs',
  'Home office optimisation': 'daylight-acoustic-optimisation',
  'Distributed BIM dashboard': 'bim-dashboard',
  REschool: 'reschool',
  'Photo sculptures': 'photo-sculptures',
  'Clima-Colombia': 'clima-colombia',
  'Climate classification': 'climate-classification',
  'Colombia climate data processing': 'colombia-climate-data',
}

// Approved consequence headings (round 2d, 2026-12-22). Everything else waits for the 5.4 edit pass.
const HEADING: Record<string, string> = {
  SG50: 'Ten steps to a pavilion that can be built',
  'Seating Bowl Generator': 'Ask for a better view, and the stand climbs', // the Stretch page heading
}

/** One zoom entry per legacy title; Free labs has two entries but one page. */
export const ENTRIES: WfProject[] = PROJECTS.map((p) => {
  const s = SIZES[p.title] ?? { m: 1, basis: 'proposal' as const }
  const band = (Object.keys(BAND_FROM) as BandId[]).filter((b) => s.m >= BAND_FROM[b]).pop()!
  return {
    slug: SLUG[p.title],
    title: p.title,
    page: p.title === 'Free labs 1 and 2' || p.title === 'Free lab 3' ? 'Free labs' : p.title,
    year: p.year,
    place: p.place,
    band,
    size: s.m,
    measured: s.basis === 'model',
    variant: band === 'territory' ? 'link-out' : p.consequence === 'shown' ? 'consequence' : 'object',
    hero: p.title === 'Lansdowne Road Stadium' ? 'model' : 'image',
    heading: HEADING[p.title] ?? p.title,
    couldShow: p.consequence === 'data',
  }
})

/** One per page, named by its page (Free labs: one page, two zoom entries and two index rows).
 *  A page with several entries takes its smallest one, so it has one place on the size spine (decided 2026-12-23). */
export const PAGES: WfProject[] = ENTRIES.filter((e) => !ENTRIES.some((f) => f.slug === e.slug && f.size < e.size))
  .filter((e, i, a) => a.findIndex((f) => f.slug === e.slug) === i)
  .map((e) => ({ ...e, title: e.page }))

export const bySlug = (slug: string) => PAGES.find((p) => p.slug === slug)

/** Neighbours by size, across all bands: the scale spine, walked one step at a time from a page. */
export function neighbours(slug: string) {
  const sorted = [...PAGES].sort((a, b) => a.size - b.size)
  const i = sorted.findIndex((p) => p.slug === slug)
  return { smaller: sorted[i - 1], larger: sorted[i + 1] }
}

export const sizeLabel = (p: Pick<WfProject, 'size' | 'measured'>) => (p.measured ? `${fmtSize(p.size)} (measured)` : `\u2248 ${fmtSize(p.size)}`)

/** Illustrative filter values (tag-map groups). Real values, and which pages carry them, arrive with 2.2. */
export const TAG_GROUPS: { id: 'does' | 'building' | 'with'; name: string; tags: string[] }[] = [
  { id: 'does', name: 'What it does', tags: ['Rationalisation', 'Panelisation', 'Fabrication', 'View analysis', 'Optimisation', 'Climate', 'Software tools'] },
  { id: 'building', name: 'Building type', tags: ['Stadium', 'Tower', 'Pavilion'] },
  { id: 'with', name: 'Built with', tags: ['Rhino + Grasshopper', 'GenerativeComponents', 'C#', 'OpenGL'] },
]

export const kebab = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
