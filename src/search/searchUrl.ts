import { getChapters, isChapterId } from '../content/api'
import type { ChapterId } from '../content/types'

/**
 * The search page's URL (stories #52 and #53): `/search?q=quorum&ch=ch03,ch05`.
 *
 * `q` is the query and `ch` the selected chapter ids. Keeping both in the URL
 * means a reload or a shared link shows the same results.
 */

export interface SearchState {
  query: string
  /** Selected chapters in book order. Empty means all chapters. */
  chapters: ChapterId[]
}

/** Reads the query and chapters from the URL. Unknown chapter ids are ignored. */
export function readSearchParams(params: URLSearchParams): SearchState {
  const query = params.get('q')?.trim() ?? ''
  const wanted = new Set(
    (params.get('ch') ?? '')
      .split(',')
      .map((id) => id.trim())
      .filter(isChapterId),
  )
  // Book order, without duplicates, whatever order the URL used.
  const chapters = getChapters()
    .map((c) => c.id)
    .filter((id) => wanted.has(id))
  return { query, chapters }
}

/**
 * The `?q=...&ch=...` part of the URL, or '' for an empty search. Chapter ids
 * are joined with plain commas so the link stays readable.
 */
export function searchString({ query, chapters }: SearchState): string {
  const parts: string[] = []
  if (query) parts.push(`q=${encodeURIComponent(query)}`)
  if (chapters.length > 0) parts.push(`ch=${chapters.join(',')}`)
  return parts.length > 0 ? `?${parts.join('&')}` : ''
}
