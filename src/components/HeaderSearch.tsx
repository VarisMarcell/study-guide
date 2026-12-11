import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { readSearchParams, searchString } from '../search/searchUrl'
import Button from './Button'
import './HeaderSearch.css'

function SearchIcon() {
  return (
    <svg
      className="header-search__icon"
      viewBox="0 0 24 24"
      width="20"
      height="20"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="10" cy="10" r="6.5" fill="none" stroke="currentColor" strokeWidth="2.5" />
      <path d="M15 15l6 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

/**
 * The search box in the site header (story #54).
 *
 * - Enter goes to `#/search?q=<query>`. On /search it keeps the chosen
 *   chapters and shows the same query as the page's own box.
 * - Phones: it collapses to a 44×44 "Search" button that opens the box on its
 *   own row. Escape closes it again and returns focus to the button.
 * - Wider screens: the box is always shown and the button is hidden.
 */
export default function HeaderSearch() {
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const formId = useId()
  const inputId = useId()
  const toggleId = useId()
  const input = useRef<HTMLInputElement>(null)

  const onSearchPage = pathname === '/search'
  const url = readSearchParams(new URLSearchParams(search))
  const urlQuery = onSearchPage ? url.query : ''

  const [text, setText] = useState(urlQuery)
  const [open, setOpen] = useState(false)

  // Follow the URL: show the search page's query, and clear the box and
  // close it after navigating anywhere else. Adjusting state during render
  // avoids an extra render with stale text.
  const [last, setLast] = useState({ pathname, urlQuery })
  if (last.pathname !== pathname || last.urlQuery !== urlQuery) {
    if (last.pathname !== pathname) setOpen(false)
    setLast({ pathname, urlQuery })
    setText(urlQuery)
  }

  // Opening the box on a phone puts the cursor in it. (It starts closed and
  // only the button opens it, so this never steals focus on page load.)
  useEffect(() => {
    if (open) input.current?.focus()
  }, [open])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const query = text.trim()
    navigate({
      pathname: '/search',
      search: searchString({ query, chapters: onSearchPage ? url.chapters : [] }),
    })
  }

  function onKeyDown(event: KeyboardEvent<HTMLFormElement>) {
    if (event.key !== 'Escape' || !open) return
    setOpen(false)
    document.getElementById(toggleId)?.focus()
  }

  return (
    <div role="search" aria-label="Site" className="header-search" data-open={open}>
      <Button
        id={toggleId}
        className="header-search__toggle"
        aria-expanded={open}
        aria-controls={formId}
        onClick={() => setOpen((o) => !o)}
      >
        <SearchIcon />
        <span className="header-search__hidden">Search</span>
      </Button>

      {/* Escape bubbles up from the input and button inside the form. */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions */}
      <form id={formId} className="header-search__form" onSubmit={submit} onKeyDown={onKeyDown}>
        <label htmlFor={inputId} className="header-search__hidden">
          Search the study guide
        </label>
        <input
          ref={input}
          id={inputId}
          type="search"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Search"
          autoComplete="off"
          spellCheck={false}
        />
        <Button type="submit" size="compact" className="header-search__submit">
          <SearchIcon />
          <span className="header-search__hidden">Submit search</span>
        </Button>
      </form>
    </div>
  )
}
