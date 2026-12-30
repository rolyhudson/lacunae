// Placeholder pages inside the 3.2 shell. 3.3 to 3.5 replace each of these (the 404 is already final).
import { Link, useParams } from 'react-router'
import { projectBySlug, projects } from '../content'

export const ProjectIndex = () => (
  <div className="page">
    <h1 className="display">Projects</h1>
    <ul>
      {projects.map((p) => (
        <li key={p.slug}>
          <Link to={`/projects/${p.slug}`}>{p.title}</Link>
        </li>
      ))}
    </ul>
  </div>
)

export function ProjectPage() {
  const { slug = '' } = useParams()
  const p = projectBySlug(slug)
  if (!p) return <NotFound />
  return (
    <div className="page">
      <h1 className="consequence">{p.title}</h1>
      <p className="lede">{p.years[0] === p.years[1] ? p.years[0] : `${p.years[0]}–${p.years[1]}`}</p>
      <Link to="/projects">All projects</Link>
    </div>
  )
}

export const Publications = () => (
  <div className="page narrow">
    <h1 className="display">Publications</h1>
  </div>
)
export const OtherWork = () => (
  <div className="page narrow">
    <h1 className="display">Other work</h1>
  </div>
)
export const About = () => (
  <div className="page narrow">
    <h1 className="display">About</h1>
  </div>
)

export const NotFound = () => (
  <div className="page narrow">
    <p className="eyebrow">404</p>
    <h1 className="display">Not at this scale</h1>
    <p className="mono">
      Nothing lives at this address. Try the <Link to="/projects">index</Link> or the <Link to="/">zoom</Link>.
    </p>
  </div>
)
