import { useEffect, useRef, type MouseEvent } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import { siteTitle } from '../site'
import ThemeSwitch from '../theme/ThemeSwitch'
import { AnnouncerProvider } from './Announcer'
import HeaderSearch from './HeaderSearch'
import './Layout.css'
import SiteNav from './SiteNav'

/**
 * The shell every route renders inside (stories #45 and #22).
 *
 * - Landmarks: <header>, <nav>, <main>, <footer>. Pages render only their own
 *   content (starting with one <h1>), never their own <main>.
 * - The skip link is the first Tab stop.
 * - On route change, focus moves to the new page's <h1> so screen readers
 *   announce it.
 * - Navigation (chapters, phone menu) lives in SiteNav (#46).
 * - The footer holds the theme switch (#184).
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
    <AnnouncerProvider>
      <div className="layout">
        <a className="skip-link" href="#main" onClick={skipToMain}>
          Skip to main content
        </a>

        <header className="layout-header">
          <Link to="/" className="layout-title">
            {siteTitle()}
          </Link>
          <SiteNav />
          <HeaderSearch />
        </header>

        <main id="main" ref={mainRef} tabIndex={-1} className="layout-main">
          <Outlet />
        </main>

        <footer className="layout-footer">
          <p>CPTR-495 Software Architecture · Fall 2026</p>
          <ThemeSwitch />
        </footer>
      </div>
    </AnnouncerProvider>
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
