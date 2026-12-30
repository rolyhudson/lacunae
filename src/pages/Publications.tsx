// /publications (3.5): papers, newest first, grouped by year. Reads src/content/publications.json (2.6).
// A hosted PDF where permission is granted, else the open or publisher link, else the citation alone.
// Each paper links to its project page where there is one (matched through the project downloads, plus the
// hand-set PROJECT_OF below for papers no download points at).
import { Link } from 'react-router'
import { projects } from '../content'
import type { Publication, PublicationList } from '../content'
import data from '../content/publications.json'

const publications = (data as unknown as PublicationList).publications
const PROJECT_OF: Record<string, string> = { 'inter-visibility-between-settlements-in-pre-hispanic-sierra-2021': 'lost-city' }

const projectFor = (x: Publication) =>
  projects.find(
    (p) =>
      p.slug === PROJECT_OF[x.id] ||
      p.downloads.some((d) => (x.pdf && d.file === x.pdf.file) || (d.openUrl && d.openUrl === x.openUrl)),
  )

const href = (x: Publication) => (x.pdf && x.pdf.permission === 'granted' ? `${import.meta.env.BASE_URL}papers/${encodeURIComponent(x.pdf.file)}` : x.openUrl)
/** The citation without its title (the title is the link text), tidied. */
const rest = (x: Publication) => x.citation.replace(new RegExp(`${x.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\.?`), '').replace(/\s+/g, ' ').replace(/ \./g, '.').trim()
const years = [...new Set(publications.map((x) => x.year))].sort((a, b) => b - a)

export default function Publications() {
  return (
    <div className="page narrow">
      <h1 className="display">Publications</h1>
      <p className="lede">Papers and theses, newest first. A PDF where I can host one, otherwise a link to the publisher or an open copy.</p>
      {years.map((y) => (
        <section key={y} aria-labelledby={`y${y}`}>
          <h2 id={`y${y}`} className="eyebrow">{y}</h2>
          <ul className="papers">
            {publications
              .filter((x) => x.year === y)
              .map((x) => {
                const link = href(x)
                const proj = projectFor(x)
                const hosted = !!(x.pdf && x.pdf.permission === 'granted')
                return (
                  <li key={x.id}>
                    {link ? <a href={link} {...(hosted ? {} : { rel: 'noreferrer' })}>{x.title}</a> : <span>{x.title}</span>}
                    <span className="mono grey">
                      {rest(x)} &middot; {hosted ? 'PDF' : link ? 'external link \u2197' : 'citation only'}
                    </span>
                    {proj && <span className="mono small">Project: <Link to={`/projects/${proj.slug}`}>{proj.title}</Link></span>}
                  </li>
                )
              })}
          </ul>
        </section>
      ))}
    </div>
  )
}
