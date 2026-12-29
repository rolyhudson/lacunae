// Typed access to the generated content. The JSON is validated by scripts/content.mjs when it is
// generated, so the cast here is the one place the shape is asserted (JSON can't express tuples).
import data from './projects.json'
import images from './images.json'
import type { Content, ImageManifest, OtherWork, PageImage, Project } from './types'

export const content = data as unknown as Content
export const projects: Project[] = content.projects
export const otherWork: OtherWork[] = content.other
export const projectBySlug = (slug: string) => projects.find((p) => p.slug === slug)

/** A page's curated images; the first is the lead. Key: a project slug, or `other/<id>` for Other work. */
export const imagesFor = (key: string): PageImage[] => (images as unknown as ImageManifest).pages[key] ?? []

export type * from './types'
