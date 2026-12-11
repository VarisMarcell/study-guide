import MiniSearch from 'minisearch'
import type { ChapterId } from '../content/types'
import { buildSearchDocuments, type SearchDocument, type SearchDocumentType } from './buildIndex'

/**
 * Search engine for the search & filter epic (#7, story #51), built on
 * MiniSearch over the documents from `buildSearchDocuments()` (#50).
 */

export interface SearchOptions {
  /** Only these chapters. Missing or empty means all chapters. */
  chapters?: readonly ChapterId[]
  /** Only these content types. Missing or empty means all types. */
  types?: readonly SearchDocumentType[]
}

export interface SearchResult extends SearchDocument {
  /** Relevance score; results come sorted highest first. */
  score: number
  /** The indexed terms that matched, for highlighting. */
  terms: string[]
}

/** Title matches count this many times more than body matches. */
const TITLE_BOOST = 3

/** Typo tolerance: allowed edits as a fraction of term length. */
const FUZZY = 0.2

/** Short terms aren't fuzzy-matched: one typo in "ack" matches far too much. */
const MIN_FUZZY_LENGTH = 4

export type SearchFn = (query: string, options?: SearchOptions) => SearchResult[]

/** Builds the index over `docs` right away and returns a search function for it. */
export function createSearch(docs: readonly SearchDocument[]): SearchFn {
  const byId = new Map(docs.map((doc) => [doc.id, doc]))
  const index = new MiniSearch<SearchDocument>({
    fields: ['title', 'text'],
    searchOptions: {
      boost: { title: TITLE_BOOST },
      prefix: true,
      fuzzy: (term) => (term.length >= MIN_FUZZY_LENGTH ? FUZZY : false),
      combineWith: 'AND',
    },
  })
  index.addAll(docs)

  return (query, { chapters = [], types = [] } = {}) => {
    if (query.trim() === '') return []
    const chapterSet = new Set<string>(chapters)
    const typeSet = new Set<string>(types)

    return index
      .search(query, {
        filter: (hit) => {
          const doc = byId.get(hit.id as string)
          if (!doc) return false
          return (
            (chapterSet.size === 0 || chapterSet.has(doc.chapterId)) &&
            (typeSet.size === 0 || typeSet.has(doc.type))
          )
        },
      })
      .flatMap((hit) => {
        const doc = byId.get(hit.id as string)
        return doc ? [{ ...doc, score: hit.score, terms: hit.terms }] : []
      })
  }
}

let defaultSearch: SearchFn | undefined

/**
 * Searches all study content. The index is built on the first call and
 * reused after that, so typing doesn't rebuild it on every keystroke.
 */
export function search(query: string, options?: SearchOptions): SearchResult[] {
  defaultSearch ??= createSearch(buildSearchDocuments())
  return defaultSearch(query, options)
}
