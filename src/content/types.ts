// The content model: the shape of `src/content/projects.json`, which `npm run content` generates
// (scripts/content.mjs) from the legacy archive, `content/merge-map.json` and `content/tag-map.json`.
// Never hand-edit the JSON; fix the parser or the maps. The generator validates its output against
// these rules (required fields, slug pattern, unique slugs, every legacy folder accounted for).
//
// Scale band is NOT stored: derive it from `size` with BAND_FROM, so a project can change band
// without its URL changing (ia.md).
//
// Legacy prose and link labels can name clients, so they are not in this file. They are written to the
// gitignored `content/legacy-copy.json` for the 5.4 edit pass, which writes the curated copy.

export type TagGroup = 'does' | 'building' | 'builtWith' | 'fact'
export type Tag = { group: TagGroup; name: string; slug: string }

export type SizeBasis = 'model' | 'estimate' | 'proposal'
/** One entry on the zoom and the index. Most pages have one; Free labs has two. */
export type ZoomEntry = {
  title: string
  /** largest dimension in metres (plan, or height for towers) */
  size: number
  basis: SizeBasis
  /** earliest source year */
  year: number
}

/** Click-to-load embeds and legacy viewers, classified from the legacy 3D and VIDEOS lines. */
export type Media =
  | { kind: 'sketchfab'; id: string }
  | { kind: 'youtube'; id: string }
  | { kind: 'legacy-viewer'; path: string } // a legacy .html viewer page: replaced by the shared framework (Phase 4)
  | { kind: 'other'; url: string }

export type Download = {
  name: string
  file: string
  /** the legacy folder it sits in (`<folder>/DOWNLOADS/<file>`) */
  source: string
  /** where it sits in the archive: the folder's DOWNLOADS, the shared downloads/publications, or null if the file is missing */
  location: 'folder' | 'publications' | null
  /** publisher/author permission to host the PDF (2.6); 'unknown' until confirmed */
  permission: 'unknown' | 'granted' | 'link-only'
}

export type SourceRef = {
  folder: string
  /** YYYY and month, from the legacy DATE line */
  year: number | null
  month: number | null
  place: string | null
  /** the legacy main-image override, relative to the folder */
  mainImage: string | null
}

export type Project = {
  slug: string
  title: string
  variant: 'consequence' | 'object' | 'link-out'
  hero: 'model' | 'image'
  /** first and last year across the page's sources */
  years: [number, number]
  places: string[]
  zoom: ZoomEntry[]
  /** the smallest zoom entry's size: where the page sits on the size walk */
  size: number
  tags: Tag[]
  sources: SourceRef[]
  media: { threeD: Media[]; videos: Media[] }
  downloads: Download[]
}

/** Smaller pieces that share the single "Other work" page (no page of their own). */
export type OtherWork = {
  id: string
  title: string
  years: [number, number]
  places: string[]
  sources: SourceRef[]
}

export type Content = {
  generated: 'npm run content: do not edit'
  projects: Project[]
  other: OtherWork[]
}
