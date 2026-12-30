// /about (3.5). Byline is "Lacunae" only and there are no post-2019 project pages (decided 2026-12-30), so
// this says what the body of work was, dates it, and points to LinkedIn for what came after. No contact form
// (static hosting). DRAFT copy: Roly to approve before it is logged as decided.
import { Link } from 'react-router'

export default function About() {
  return (
    <div className="page narrow">
      <h1 className="display">About</h1>
      <div className="prose">
        <p>Lacunae is a body of applied research from 2006 to 2019: software that shows architects and engineers what a design decision does, from a fa&ccedil;ade panel to a country&rsquo;s climate.</p>
        <p>It spans stadiums, towers, pavilions and climate data. Much of it was built inside live projects and then written up; the papers are on the <Link to="/publications">publications</Link> page.</p>
      </div>
      <section aria-labelledby="h-since">
        <h2 id="h-since" className="eyebrow">Since 2019</h2>
        <p className="prose">The work has moved on and is no longer shown here. <a href="https://www.linkedin.com/in/roly-hudson-5847826/" target="_blank" rel="noopener noreferrer">LinkedIn</a> has the current picture, and is the best way to get in touch.</p>
      </section>
    </div>
  )
}
