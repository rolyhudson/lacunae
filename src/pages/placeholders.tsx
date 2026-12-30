// Placeholder pages for 3.1: just enough to prove the prerender, sitemap and 404 pipeline end to end,
// with real data flowing through (project titles and years). 3.2 to 3.5 replace each of these.
import { Link, useParams } from 'react-router'
import { projectBySlug, projects } from '../content'

export const Home = () => (
  <>
    <h1>Lacunae</h1>
    <p>Software that shows architects and engineers what a design decision does, from a façade panel to a country's climate.</p>
    <Link to="/projects">Projects</Link>
  </>
)

export const ProjectIndex = () => (
  <>
    <h1>Projects</h1>
    <ul>
      {projects.map((p) => (
        <li key={p.slug}>
          <Link to={`/projects/${p.slug}`}>{p.title}</Link>
        </li>
      ))}
    </ul>
  </>
)

export function ProjectPage() {
  const { slug = '' } = useParams()
  const p = projectBySlug(slug)
  if (!p) return <NotFound />
  return (
    <>
      <h1>{p.title}</h1>
      <p>
        {p.years[0] === p.years[1] ? p.years[0] : `${p.years[0]}–${p.years[1]}`}
      </p>
      <Link to="/projects">All projects</Link>
    </>
  )
}

export const Publications = () => <h1>Publications</h1>
export const OtherWork = () => <h1>Other work</h1>
export const About = () => <h1>About</h1>

export const NotFound = () => (
  <>
    <h1>Not found</h1>
    <Link to="/">Home</Link>
  </>
)
