// The site menu (decided 2026-12-23, round 3): dropped from the sketch label on every page. The label
// "Unreasonable sketch: one continuous zoom" stays as a process memory. Hover opens it for a mouse; it is
// also a real button (click, tap, Enter), stays open while focus is inside, and Esc closes it.
// Without JavaScript the links simply sit in the mast (shell.css, html:not(.js)).
import { useRef, useState } from 'react'
import { NavLink } from 'react-router'

const ITEMS = [
  { to: '/projects', label: 'Projects' },
  { to: '/publications', label: 'Publications' },
  { to: '/other-work', label: 'Other work' },
  { to: '/about', label: 'About' },
]

export default function SketchMenu() {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const timer = useRef<number | undefined>(undefined)
  const show = () => {
    window.clearTimeout(timer.current)
    setOpen(true)
  }
  const hide = () => {
    timer.current = window.setTimeout(() => setOpen(false), 180)
  }
  return (
    <div
      className="sketch-menu"
      ref={box}
      data-open={open}
      onMouseEnter={show}
      onMouseLeave={hide}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          setOpen(false)
          box.current?.querySelector('button')?.focus()
        }
      }}
      onBlur={(e) => {
        if (!box.current?.contains(e.relatedTarget as Node)) setOpen(false)
      }}
    >
      <button type="button" className="tag" aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(!open)}>
        Unreasonable sketch: one continuous zoom <span aria-hidden="true">{open ? '\u25b4' : '\u25be'}</span>
      </button>
      <ul id="site-menu">
        {ITEMS.map((n) => (
          <li key={n.to}>
            <NavLink to={n.to} viewTransition onClick={() => setOpen(false)}>
              {n.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  )
}
