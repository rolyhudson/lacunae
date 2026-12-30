// The landing's statement and the always-working way in (approved 2026-12-22, option B). The zoom itself
// is ported in 3.7; until then the statement and the index link stand alone.
import { Link } from 'react-router'

export default function Home() {
  return (
    <section className="statement">
      <h1>Software that shows architects and engineers what a design decision does, from a fa&ccedil;ade panel to a country&rsquo;s climate.</h1>
      <p className="second">Lacunae, 2006&ndash;2019 &middot; software architecture, systems engineering and computational design for architecture, engineering and construction</p>
      <p className="index-link">
        Index of every project, without the zoom: <Link to="/projects" viewTransition>Projects</Link>
      </p>
    </section>
  )
}
