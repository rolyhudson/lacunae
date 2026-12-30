// Placeholder pages inside the 3.2 shell. 3.5 replaces each of these (the 404 is already final).
import { Link } from 'react-router'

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
