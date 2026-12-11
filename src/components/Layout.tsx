import { useEffect, useRef, type MouseEvent } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { siteTitle } from '../site'
import './Layout.css'

/**
 * The shell every route renders inside (stories #45 and #22).
 *
 * - Landmarks: <header>, <nav>, <main>, <footer>. Pages render only their own
 *   content (starting with one <h1>), never their own <main>.
 * - The skip link is the first Tab stop.
 * - On route change, focus moves to the new page's <h1> so screen readers
 *   announce it.
 *
 * The full chapter navigation and phone menu come in story #46.
 */
export default function Layout() {
  const mainRef = useRef<HTMLElement>(null)
  const { pathname } = useLocation()
  const isFirstRender = useRef(true)

  useEffect(() => {
    // Leave focus alone on the first load; only move it on navigation.
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    focusMainHeading(mainRef.current)
  }, [pathname])

  // A plain href="#main" would replace the hash route (we use hash routing,
  // see ADR-001), so the skip link moves focus itself.
  function skipToMain(event: MouseEvent<HTMLAnchorElement>) {
    event.preventDefault()
    mainRef.current?.focus()
  }

  return (
    <div className="layout">
      <a className="skip-link" href="#main" onClick={skipToMain}>
        Skip to main content
      </a>

      <header className="layout-header">
        <Link to="/" className="layout-title">
          {siteTitle()}
        </Link>
        <nav aria-label="Main">
          <ul className="layout-nav">
            <li>
              <NavLink to="/" end>
                Home
              </NavLink>
            </li>
            <li>
              <NavLink to="/practice">Practice</NavLink>
            </li>
            <li>
              <NavLink to="/flashcards">Flash cards</NavLink>
            </li>
            <li>
              <NavLink to="/search">Search</NavLink>
            </li>
          </ul>
        </nav>
      </header>

      <main id="main" ref={mainRef} tabIndex={-1} className="layout-main">
        <Outlet />
      </main>

      <footer className="layout-footer">
        <p>CPTR-495 Software Architecture · Fall 2026</p>
      </footer>
    </div>
  )
}

function focusMainHeading(main: HTMLElement | null) {
  if (!main) return
  const heading = main.querySelector('h1')
  if (heading) {
    heading.setAttribute('tabindex', '-1')
    heading.focus()
  } else {
    main.focus()
  }
}
