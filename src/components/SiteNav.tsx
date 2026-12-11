import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { NavLink, useLocation } from 'react-router'
import { getChapters } from '../content/api'
import { chapterLabel } from './chapterLabel'
import './SiteNav.css'

/**
 * Main navigation (story #46): Home, every chapter, Practice, Flash cards
 * and Search.
 *
 * - Phones: everything sits behind a "Menu" button.
 * - Wider screens: the main links are always shown; chapters open from a
 *   "Chapters" button.
 * - Both buttons are disclosure buttons with `aria-expanded`. Escape closes
 *   whatever is open and returns focus to its button. Navigating closes both.
 * - NavLink marks the current page with `aria-current="page"`.
 */
export default function SiteNav() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [chaptersOpen, setChaptersOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const chaptersButton = useRef<HTMLButtonElement>(null)
  const chaptersGroup = useRef<HTMLLIElement>(null)
  const menuId = useId()
  const chaptersId = useId()
  const { pathname } = useLocation()

  // Close everything after navigating. Adjusting state during render (rather
  // than in an effect) avoids an extra render with the old menu still open.
  const [lastPath, setLastPath] = useState(pathname)
  if (pathname !== lastPath) {
    setLastPath(pathname)
    setMenuOpen(false)
    setChaptersOpen(false)
  }

  // Close the chapter list when clicking or tabbing outside it.
  useEffect(() => {
    if (!chaptersOpen) return
    function closeIfOutside(event: Event) {
      if (!chaptersGroup.current?.contains(event.target as Node)) setChaptersOpen(false)
    }
    document.addEventListener('pointerdown', closeIfOutside)
    document.addEventListener('focusin', closeIfOutside)
    return () => {
      document.removeEventListener('pointerdown', closeIfOutside)
      document.removeEventListener('focusin', closeIfOutside)
    }
  }, [chaptersOpen])

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== 'Escape') return
    if (chaptersOpen) {
      setChaptersOpen(false)
      chaptersButton.current?.focus()
    } else if (menuOpen) {
      setMenuOpen(false)
      menuButton.current?.focus()
    }
  }

  return (
    // Escape handling bubbles up from the links and buttons inside the nav.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <nav aria-label="Main" className="site-nav" onKeyDown={onKeyDown}>
      <button
        ref={menuButton}
        type="button"
        className="site-nav-toggle"
        aria-expanded={menuOpen}
        aria-controls={menuId}
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span aria-hidden="true" className="site-nav-icon" />
        Menu
      </button>

      <ul id={menuId} className="site-nav-list" data-open={menuOpen}>
        <li>
          <NavLink to="/" end>
            Home
          </NavLink>
        </li>
        <li className="site-nav-chapters" ref={chaptersGroup}>
          <button
            ref={chaptersButton}
            type="button"
            className="site-nav-chapters-toggle"
            aria-expanded={chaptersOpen}
            aria-controls={chaptersId}
            onClick={() => setChaptersOpen((open) => !open)}
          >
            Chapters
            <span aria-hidden="true" className="site-nav-caret" />
          </button>
          <ul id={chaptersId} className="site-nav-chapter-list" data-open={chaptersOpen}>
            {getChapters().map((chapter) => (
              <li key={chapter.id}>
                <NavLink to={`/chapter/${chapter.id}`}>
                  {chapterLabel(chapter.number, chapter.title)}
                </NavLink>
              </li>
            ))}
          </ul>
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
  )
}
