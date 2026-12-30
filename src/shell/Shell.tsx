// The layout route (3.2): skip link, mast, main, footer. The landing (`handle: { landing: true }`) is one
// screen with no footer, because scrolling there drives the zoom and would never reach one.
import { useEffect, useRef } from 'react'
import { Link, Outlet, ScrollRestoration, useLocation, useMatches } from 'react-router'
import Footer from './Footer'
import SketchMenu from './SketchMenu'
import './shell.css'

/** After a client-side navigation, start the reader at the new page: focus <main> (skip link target). */
function useRouteFocus() {
  const { pathname } = useLocation()
  const first = useRef(true)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [pathname])
}

export default function Shell() {
  const landing = useMatches().some((m) => (m.handle as { landing?: boolean } | undefined)?.landing)
  useRouteFocus()
  return (
    <>
    <div className={landing ? 'shell shell--landing' : 'shell'}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header className="mast">
        <Link to="/" className="wordmark" viewTransition>
          Lacunae
        </Link>
        <SketchMenu />
      </header>
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      {!landing && <Footer />}
      <ScrollRestoration />
    </div>
    {/* The landing is fixed to the screen; this tall block gives the page the scroll that drives the zoom. */}
    {landing && <div className="runway" aria-hidden="true" />}
    </>
  )
}
