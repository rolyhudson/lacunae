// The landing: the statement (approved 2026-12-22, option B), the always-working way in, and the zoom (3.7).
import { Link } from 'react-router'
import Zoom from '../zoom/Zoom'

export default function Home() {
  return (
    <>
    <section className="statement">
      <h1>Software that shows architects and engineers what a design decision does, from a fa&ccedil;ade panel to a country&rsquo;s climate.</h1>
      <p className="second">Lacunae, 2006&ndash;2019 &middot; software architecture, systems engineering and computational design for architecture, engineering and construction</p>
      <p className="index-link">
        Index of every project, without the zoom: <Link to="/projects" viewTransition>Projects</Link>
      </p>
    </section>
    <Zoom />
    </>
  )
}
