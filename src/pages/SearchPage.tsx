import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import Button from '../components/Button'
import { chapterLabel } from '../components/chapterLabel'
import Highlight from '../components/Highlight'
import { useAnnounce } from '../components/useAnnounce'
import { usePageTitle } from '../components/usePageTitle'
import { getChapter, getChapters } from '../content/api'
import type { ChapterId } from '../content/types'
import {
  buildSearchDocuments,
  type SearchDocument,
  type SearchDocumentType,
} from '../search/buildIndex'
import { search, type SearchResult } from '../search/search'
import { readSearchParams, searchString, type SearchState } from '../search/searchUrl'
import { snippet } from '../search/snippet'
import './SearchPage.css'

/** Wait this long after the last keystroke before searching. */
const DEBOUNCE_MS = 150

const TYPE_LABELS: Record<SearchDocumentType, string> = {
  explanation: 'Explanation',
  problem: 'Problem',
  flashcard: 'Flash card',
}

let allDocuments: SearchResult[] | undefined

/**
 * Everything, for an empty query with chapters picked (#53): "show me all of
 * Chapter 5". Built once, like the search index.
 */
function everything(): SearchResult[] {
  allDocuments ??= buildSearchDocuments().map((doc: SearchDocument) => ({
    ...doc,
    score: 0,
    terms: [],
  }))
  return allDocuments
}

/** "the Introduction", "Chapter 3", "Chapters 3, 5" or "the Introduction and Chapter 3". */
function chapterNames(ids: readonly ChapterId[]): string {
  const numbers = ids.flatMap((id) => {
    const n = getChapter(id)?.number
    return n === undefined || n === 0 ? [] : [n]
  })
  const parts: string[] = []
  if (ids.includes('intro')) parts.push('the Introduction')
  if (numbers.length > 0) {
    parts.push(`${numbers.length === 1 ? 'Chapter' : 'Chapters'} ${numbers.join(', ')}`)
  }
  return parts.join(' and ')
}

/**
 * `/search?q=...&ch=...` (stories #52 and #53): search explanations, problems
 * and flash cards, and narrow the results to some chapters.
 *
 * The query and chapters live in the URL, so reloading or sharing the link
 * shows the same results, and Back from a result returns here. Typing updates
 * the URL (and the results) about 150 ms after the last keystroke, replacing
 * the history entry so each keystroke isn't its own Back step.
 */
export default function SearchPage() {
  usePageTitle('Search')
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { query, chapters } = useMemo(() => readSearchParams(params), [params])
  const chapterKey = chapters.join(',')
  const inputId = useId()

  // What's in the box. It runs ahead of `query` while you type.
  const [text, setText] = useState(query)
  // When the URL changes from outside (Back, a shared link), show its query.
  // Adjusting state during render avoids an extra render with the old text.
  const [lastQuery, setLastQuery] = useState(query)
  if (query !== lastQuery) {
    setLastQuery(query)
    if (query !== text.trim()) setText(query)
  }

  useEffect(() => {
    const value = text.trim()
    if (value === query) return
    const timer = setTimeout(() => {
      const next = {
        query: value,
        chapters: chapterKey ? (chapterKey.split(',') as ChapterId[]) : [],
      }
      navigate({ search: searchString(next) }, { replace: true })
    }, DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [text, query, chapterKey, navigate])

  function go(next: SearchState) {
    navigate({ search: searchString(next) }, { replace: true })
  }

  // Enter searches right away instead of waiting for the debounce.
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    go({ query: text.trim(), chapters })
  }

  // Matches in every chapter: they give the per-chapter counts, then the
  // chapter filter narrows them. The index is built once (#51).
  const matches = useMemo(() => (query ? search(query) : everything()), [query])
  const counts = new Map<ChapterId, number>()
  for (const m of matches) counts.set(m.chapterId, (counts.get(m.chapterId) ?? 0) + 1)

  const selected = new Set(chapters)
  let results: SearchResult[] = []
  if (selected.size > 0) results = matches.filter((m) => selected.has(m.chapterId))
  else if (query) results = matches
  const status = statusMessage(query, chapters, results.length)

  // Screen reader users hear the result count after the results change
  // (#55), through the shared live region (#28). Not on first load: the
  // Layout moves focus to the <h1> then, and the count is right below it.
  const announce = useAnnounce()
  const firstStatus = useRef(true)
  useEffect(() => {
    if (firstStatus.current) {
      firstStatus.current = false
      return
    }
    announce(status)
  }, [status, announce])

  // Escape clears the box and the results right away.
  function onInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Escape' || text === '') return
    event.preventDefault()
    setText('')
    go({ query: '', chapters })
  }

  return (
    <div className="search-page">
      <h1>Search</h1>

      <form role="search" aria-label="Study guide" className="search-form" onSubmit={submit}>
        <label htmlFor={inputId}>Search explanations, problems and flash cards</label>
        <input
          id={inputId}
          type="search"
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={onInputKeyDown}
          autoComplete="off"
          spellCheck={false}
        />
      </form>

      <ChapterFilter
        selected={selected}
        counts={counts}
        total={matches.length}
        onChange={(next) => go({ query, chapters: next })}
      />

      <p className="search-status">{status}</p>

      {results.length > 0 && (
        <ol className="search-results" aria-label="Results">
          {results.map((result) => (
            <ResultItem key={result.id} result={result} />
          ))}
        </ol>
      )}
    </div>
  )
}

function statusMessage(query: string, chapters: readonly ChapterId[], count: number) {
  const where = chapters.length > 0 ? ` in ${chapterNames(chapters)}` : ''
  if (query === '' && chapters.length === 0) return 'Type to search the study guide.'
  if (query === '') return `${count} ${count === 1 ? 'item' : 'items'}${where}`
  if (count === 0) return `No results for “${query}”${where}.`
  return `${count} ${count === 1 ? 'result' : 'results'} for “${query}”${where}`
}

interface ChapterFilterProps {
  selected: ReadonlySet<ChapterId>
  /** How many matches each chapter has for the current query. */
  counts: ReadonlyMap<ChapterId, number>
  total: number
  onChange: (chapters: ChapterId[]) => void
}

/**
 * Pick one or more chapters (#53). Real checkboxes in a fieldset; "All
 * chapters" is checked when none are picked, and checking it clears them.
 * On phones the checkboxes sit behind a "Chapters" button (#55), so the
 * results aren't pushed off screen.
 */
function ChapterFilter({ selected, counts, total, onChange }: ChapterFilterProps) {
  const [open, setOpen] = useState(false)
  const fieldsetId = useId()
  const toggleId = useId()

  // Escape closes the phone "Chapters" panel and returns focus to its button
  // (#212), like the header search. On wide screens the button is hidden and
  // the checkboxes always show, so focus stays where it is.
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'Escape' || !open) return
    setOpen(false)
    const toggle = document.getElementById(toggleId)
    if (toggle && getComputedStyle(toggle).display !== 'none') toggle.focus()
  }

  function toggle(id: ChapterId) {
    const next = new Set(selected)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    onChange(
      getChapters()
        .map((c) => c.id)
        .filter((c) => next.has(c)),
    )
  }

  return (
    // Escape bubbles up from the checkboxes and the button inside.
    // eslint-disable-next-line jsx-a11y/no-static-element-interactions
    <div className="search-filter" data-open={open} onKeyDown={onKeyDown}>
      <Button
        id={toggleId}
        className="search-filter__toggle"
        aria-expanded={open}
        aria-controls={fieldsetId}
        onClick={() => setOpen((o) => !o)}
      >
        Chapters: {selected.size === 0 ? 'all' : `${selected.size} selected`}
        <span aria-hidden="true" className="search-filter__caret" />
      </Button>

      <fieldset id={fieldsetId} className="search-filter__fields">
        <legend>Chapters</legend>
        <ul className="search-filter__list">
          <li>
            <label>
              <input type="checkbox" checked={selected.size === 0} onChange={() => onChange([])} />
              All chapters <span className="search-filter__count">({total})</span>
            </label>
          </li>
          {getChapters().map((c) => (
            <li key={c.id}>
              <label>
                <input type="checkbox" checked={selected.has(c.id)} onChange={() => toggle(c.id)} />
                {chapterLabel(c.number, c.title)}{' '}
                <span className="search-filter__count">({counts.get(c.id) ?? 0})</span>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
    </div>
  )
}

function ResultItem({ result }: { result: SearchResult }) {
  const chapter = getChapter(result.chapterId)
  return (
    <li className="search-result">
      <h2 className="search-result__title">
        <Link to={result.href}>
          <Highlight text={result.title} terms={result.terms} />
        </Link>
      </h2>
      <p className="search-result__meta">
        <span className="search-badge">{TYPE_LABELS[result.type]}</span>
        {chapter && <span>{chapterLabel(chapter.number, chapter.title)}</span>}
      </p>
      {result.text && (
        <p className="search-result__snippet">
          <Highlight text={snippet(result.text, result.terms)} terms={result.terms} />
        </p>
      )}
    </li>
  )
}
