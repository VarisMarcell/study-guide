import { useEffect, useId, useMemo, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router'
import { chapterLabel } from '../components/chapterLabel'
import { usePageTitle } from '../components/usePageTitle'
import { getChapter } from '../content/api'
import type { SearchDocumentType } from '../search/buildIndex'
import { search, type SearchResult } from '../search/search'
import { snippet } from '../search/snippet'
import './SearchPage.css'

/** Wait this long after the last keystroke before searching. */
const DEBOUNCE_MS = 150

const TYPE_LABELS: Record<SearchDocumentType, string> = {
  explanation: 'Explanation',
  problem: 'Problem',
  flashcard: 'Flash card',
}

/** Writes `value` to the `q` parameter, keeping any others. */
function withQuery(params: URLSearchParams, value: string) {
  const next = new URLSearchParams(params)
  if (value) next.set('q', value)
  else next.delete('q')
  return next
}

/**
 * `/search?q=...` (story #52): search explanations, problems and flash cards
 * from every chapter.
 *
 * The query lives in the URL, so reloading or sharing the link shows the same
 * results, and Back from a result returns here. Typing updates the URL (and
 * the results) about 150 ms after the last keystroke, replacing the history
 * entry so each keystroke isn't its own Back step.
 */
export default function SearchPage() {
  usePageTitle('Search')
  const [params, setParams] = useSearchParams()
  const query = params.get('q')?.trim() ?? ''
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
    const timer = setTimeout(
      () => setParams((prev) => withQuery(prev, value), { replace: true }),
      DEBOUNCE_MS,
    )
    return () => clearTimeout(timer)
  }, [text, query, setParams])

  // Enter searches right away instead of waiting for the debounce.
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setParams((prev) => withQuery(prev, text.trim()), { replace: true })
  }

  // The index is built on the first search and reused after that (#51).
  const results = useMemo(() => search(query), [query])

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
          autoComplete="off"
          spellCheck={false}
        />
      </form>

      <SearchStatus query={query} count={results.length} />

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

function SearchStatus({ query, count }: { query: string; count: number }) {
  let message: string
  if (query === '') message = 'Type to search the study guide.'
  else if (count === 0) message = `No results for “${query}”.`
  else message = `${count} ${count === 1 ? 'result' : 'results'} for “${query}”`
  return <p className="search-status">{message}</p>
}

function ResultItem({ result }: { result: SearchResult }) {
  const chapter = getChapter(result.chapterId)
  return (
    <li className="search-result">
      <h2 className="search-result__title">
        <Link to={result.href}>{result.title}</Link>
      </h2>
      <p className="search-result__meta">
        <span className="search-badge">{TYPE_LABELS[result.type]}</span>
        {chapter && <span>{chapterLabel(chapter.number, chapter.title)}</span>}
      </p>
      {result.text && (
        <p className="search-result__snippet">{snippet(result.text, result.terms)}</p>
      )}
    </li>
  )
}
