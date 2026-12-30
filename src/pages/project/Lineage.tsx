// The lineage strip: a line of work that runs through several pages, in date order, with the current page
// marked. Pages link to each other; an off-site step (BHoM) names what it is and links out.
import { Link } from 'react-router'
import type { Lineage as LineageData } from '../../content'

const years = (y: LineageData['steps'][number]['years']) => (typeof y === 'string' ? y : y ? (y[0] === y[1] ? `${y[0]}` : `${y[0]}\u2013${y[1]}`) : '')

export default function Lineage({ lineage, current }: { lineage: LineageData; current: string }) {
  return (
    <section aria-labelledby="h-line" className="lineage">
      <h2 id="h-line" className="eyebrow">Part of a line of work: {lineage.title}</h2>
      <ol className="line-steps">
        {lineage.steps.map((s) => {
          const here = s.slug === current
          const name = s.title ?? s.label
          return (
            <li key={s.slug ?? s.label} aria-current={here ? 'step' : undefined} className={here ? 'here' : undefined}>
              <span className="mono small grey">{years(s.years)}</span>
              {s.slug && !here ? <Link to={`/projects/${s.slug}`}>{name}</Link> : <span className="line-name">{name}</span>}
              <span className="line-role">{s.role}</span>
              {s.links && (
                <ul className="line-links mono small">
                  {s.links.map((l) => (
                    <li key={l.href}>
                      <a href={l.href} rel="noreferrer">{l.label} &#8599;</a>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          )
        })}
      </ol>
    </section>
  )
}
