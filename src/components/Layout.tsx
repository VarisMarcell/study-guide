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
 *   announce it. If the link names a section (`#/chapter/ch05#ch05-outbox`,
 *   as search results do), focus and scroll go to that heading instead (#212).
 *   A page can also mark one element `data-arrival-focus`, such as the problem
 *   or card a search result opened (#234), and focus goes there instead.
 * - Navigation (chapters, phone menu) lives in SiteNav (#46).
 * - The footer holds the theme switch (#184).
 */
export default function Layout() {
  const mainRef = useRef<HTMLElement>(null)
  const { pathname, hash } = useLocation()
  const isFirstRender = useRef(true)

  useEffect(() => {
    // Leave focus alone on the first load, unless the link names a section
    // (a search result opened in a new tab); otherwise only move it on navigation.
    if (isFirstRender.current) {
      isFirstRender.current = false
      if (!focusSection(mainRef.current, hash)) focusArrival(mainRef.current)
      return
    }
    if (!focusSection(mainRef.current, hash) && !focusArrival(mainRef.current)) {
      focusMainHeading(mainRef.current)
    }
  }, [pathname, hash])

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

/**
 * Scrolls to and focuses the element the URL's hash names, if it's in <main>.
 * Returns false when there's no such element, so the caller can fall back.
 */
function focusSection(main: HTMLElement | null, hash: string): boolean {
  if (!main || hash.length < 2) return false
  const target = document.getElementById(decodeURIComponent(hash.slice(1)))
  if (!target || !main.contains(target)) return false
  target.setAttribute('tabindex', '-1')
  // Instant, never smooth, like "On this page" (#182): respects reduced motion.
  // (The `?.` is for test environments without scrolling.)
  target.scrollIntoView?.({ block: 'start', behavior: 'instant' })
  target.focus({ preventScroll: true })
  return true
}

/**
 * Focuses the element the page marked with `data-arrival-focus` (#234), if any.
 * Returns false when nothing is marked, so the caller can fall back.
 */
function focusArrival(main: HTMLElement | null): boolean {
  const target = main?.querySelector<HTMLElement>('[data-arrival-focus]')
  if (!target) return false
  target.setAttribute('tabindex', '-1')
  target.scrollIntoView?.({ block: 'center', behavior: 'instant' })
  target.focus({ preventScroll: true })
  return true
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
