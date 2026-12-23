import { Link } from 'react-router'
import { Note, Shell } from './ui'

export default function NotFound() {
  return (
    <Shell>
      <div className="page narrow">
        <p className="eyebrow">404</p>
        <h1 className="display">Not at this scale</h1>
        <p className="mono">Nothing lives at this address. Try the <Link to="/projects">index</Link> or the <Link to="/">zoom</Link>.</p>
        <Note>Old *.html URLs land here too; they are not redirected (ia.md, 7.5). On Pages, deep links go through 404.html first (3.1).</Note>
      </div>
    </Shell>
  )
}
