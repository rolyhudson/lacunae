// Typed access to the generated content. The JSON is validated by scripts/content.mjs when it is
// generated, so the cast here is the one place the shape is asserted (JSON can't express tuples).
import data from './projects.json'
import images from './images.json'
import type { Content, ImageManifest, Lineage, OtherWork, PageImage, Project } from './types'

export const content = data as unknown as Content
export const projects: Project[] = content.projects
export const otherWork: OtherWork[] = content.other
export const lineages: Lineage[] = content.lineages
/** The line of work a page belongs to, if any (3.4 draws it as a strip with the current page marked). */
export const lineageFor = (slug: string) => lineages.find((l) => l.steps.some((s) => s.slug === slug))
export const projectBySlug = (slug: string) => projects.find((p) => p.slug === slug)

/** A page's curated images; the first is the lead. Key: a project slug, or `other/<id>` for Other work. */
export const imagesFor = (key: string): PageImage[] => (images as unknown as ImageManifest).pages[key] ?? []

export type * from './types'
