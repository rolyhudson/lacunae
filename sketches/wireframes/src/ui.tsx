import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Link, NavLink } from 'react-router'

// Wireframe kit: the real shell (header, nav, footer) plus placeholders and annotation notes.
// Notes are the wireframe's design decisions; the toggle hides them to see the page clean.

// Header: Projects only (inner pages). The rest sits small in the footer there, and in the sketch-label menu on the landing.
const SECONDARY = [
  { to: '/publications', label: 'Publications' },
  { to: '/other-work', label: 'Other work' },
  { to: '/about', label: 'About' },
]

export function Shell({ children, home = false }: { children: ReactNode; home?: boolean }) {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      {/* The landing draws its own mast (sketch type sizes, menu under the sketch label); it has no footer,
          because scrolling there drives the zoom and would never reach one. */}
      {!home && (
        <header className="hdr">
          <Link to="/" className="wordmark" viewTransition>Lacunae</Link>
          <nav aria-label="Site"><NavLink to="/projects" viewTransition>Projects</NavLink></nav>
        </header>
      )}
      <main id="main" tabIndex={-1}>{children}</main>
      {!home && <Footer />}
      <NotesToggle />
    </>
  )
}

/** Landing menu: the sketch label "Unreasonable sketch: one continuous zoom" stays as a process memory and
    opens the site menu. Hover opens it for a mouse; it is also a real button (click, tap, Enter), stays open
    while focus is inside, and Esc closes it, so it works without a pointer. */
export function SketchMenu() {
  const [open, setOpen] = useState(() => new URLSearchParams(location.search).has('menu')) // ?menu: open, for review screenshots
  const box = useRef<HTMLDivElement>(null)
  const timer = useRef<number | undefined>(undefined)
  const show = () => { window.clearTimeout(timer.current); setOpen(true) }
  const hide = () => { timer.current = window.setTimeout(() => setOpen(false), 180) }
  return (
    <div
      className="sketch-menu"
      ref={box}
      onMouseEnter={show}
      onMouseLeave={hide}
      onKeyDown={(e) => { if (e.key === 'Escape') { setOpen(false); box.current?.querySelector('button')?.focus() } }}
      onBlur={(e) => { if (!box.current?.contains(e.relatedTarget as Node)) setOpen(false) }}
    >
      <button type="button" className="tag" aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(!open)}>
        Unreasonable sketch: one continuous zoom <span aria-hidden="true">{open ? '\u25b4' : '\u25be'}</span>
      </button>
      <ul id="site-menu" hidden={!open}>
        <li><Link to="/projects" viewTransition>Projects</Link></li>
        {SECONDARY.map((n) => <li key={n.to}><Link to={n.to} viewTransition>{n.label}</Link></li>)}
      </ul>
    </div>
  )
}

function Footer() {
  return (
    <footer className="ftr">
      <nav aria-label="More" className="mono">
        <ul>
          {SECONDARY.map((n) => <li key={n.to}><NavLink to={n.to} viewTransition>{n.label}</NavLink></li>)}
        </ul>
      </nav>
      <ul className="mono">
        <li><a href="#climate-repos">Climate repos on GitHub</a></li>
        <li><span className="tbd">LinkedIn, once the byline is settled</span></li>
        <li>Lacunae, 2006&ndash;2019</li>
      </ul>
      <Note>Small footer on every page, the landing included: Publications, Other work and About live here, not in the header. Also the climate repos (8.3 back-links) and LinkedIn after the byline question. No contact form (static hosting).</Note>
    </footer>
  )
}

function NotesToggle() {
  const [on, setOn] = useState(() => localStorage.getItem('wf-notes') !== 'off')
  useEffect(() => {
    document.documentElement.classList.toggle('wf-clean', !on)
    localStorage.setItem('wf-notes', on ? 'on' : 'off')
  }, [on])
  return (
    <button type="button" className="wf-toggle" aria-pressed={on} onClick={() => setOn(!on)}>
      Wireframe notes: {on ? 'on' : 'off'}
    </button>
  )
}

/** A design decision pinned to the place it applies. Not part of the real page. */
export function Note({ children }: { children: ReactNode }) {
  return <aside className="wf-note" aria-label="Wireframe note">{children}</aside>
}

/** Placeholder for an image, drawing or 3D view: crossed box with what goes there. */
export function Box({ label, ratio = '4 / 3', style, name, children }: {
  label: string
  ratio?: string
  style?: CSSProperties
  /** view-transition-name, for the zoom-to-page handoff */
  name?: string
  children?: ReactNode
}) {
  return (
    <div className="box" style={{ aspectRatio: ratio, viewTransitionName: name, ...style }}>
      <svg aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 100 100">
        <line x1="0" y1="0" x2="100" y2="100" />
        <line x1="100" y1="0" x2="0" y2="100" />
      </svg>
      <span className="box-label">{label}</span>
      {children}
    </div>
  )
}

/** Placeholder text: grey bars, so nobody reads wireframe copy as proposed copy. */
export function Lines({ n = 3, mono = false }: { n?: number; mono?: boolean }) {
  return (
    <div className={mono ? 'lines lines-mono' : 'lines'} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => <span key={i} style={{ width: i === n - 1 ? '62%' : '100%' }} />)}
    </div>
  )
}
