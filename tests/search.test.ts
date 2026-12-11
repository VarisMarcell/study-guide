import { describe, expect, it, vi } from 'vitest'
import type { ChapterId } from '../src/content/types'
import type { SearchDocument, SearchDocumentType } from '../src/search/buildIndex'
import { createSearch } from '../src/search/search'

vi.mock('../src/search/buildIndex', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../src/search/buildIndex')>()
  return { ...actual, buildSearchDocuments: vi.fn(actual.buildSearchDocuments) }
})

function doc(
  id: string,
  chapterId: ChapterId,
  type: SearchDocumentType,
  title: string,
  text: string,
): SearchDocument {
  return { id, chapterId, type, section: 's', title, text, href: `/chapter/${chapterId}` }
}

const docs = [
  doc(
    'ch05-ex-01',
    'ch05',
    'explanation',
    'Retries and idempotency',
    'A retry can repeat a write.',
  ),
  doc('ch05-fc-01', 'ch05', 'flashcard', 'Timeout', 'How long to wait before giving up.'),
  doc('ch06-ex-01', 'ch06', 'explanation', 'Caching', 'Keep idempotency keys in a cache.'),
  doc('ch06-pp-01', 'ch06', 'problem', 'What does a load balancer do?', 'Spreads requests.'),
  doc('ch07-fc-01', 'ch07', 'flashcard', 'Replication', 'Copies of data on several nodes.'),
]

const search = createSearch(docs)
const ids = (results: { id: string }[]) => results.map((r) => r.id)

describe('search', () => {
  it('finds an exact word and returns the document fields', () => {
    const [first] = search('replication')
    expect(first).toMatchObject(docs[4])
    expect(first.score).toBeGreaterThan(0)
    expect(first.terms).toContain('replication')
  })

  it('matches word prefixes', () => {
    expect(ids(search('idemp'))).toEqual(expect.arrayContaining(['ch05-ex-01', 'ch06-ex-01']))
    expect(ids(search('balanc'))).toEqual(['ch06-pp-01'])
  })

  it('matches small typos', () => {
    expect(ids(search('replicaton'))).toEqual(['ch07-fc-01'])
    expect(ids(search('tineout'))).toEqual(['ch05-fc-01'])
  })

  it('ranks title matches above body matches', () => {
    expect(ids(search('idempotency'))).toEqual(['ch05-ex-01', 'ch06-ex-01'])
  })

  it('requires every word to match', () => {
    expect(ids(search('idempotency cache'))).toEqual(['ch06-ex-01'])
  })

  it('filters by chapter', () => {
    expect(ids(search('idempotency', { chapters: ['ch06'] }))).toEqual(['ch06-ex-01'])
    expect(search('replication', { chapters: ['ch05', 'ch06'] })).toEqual([])
  })

  it('treats an empty chapter list as all chapters', () => {
    expect(ids(search('idempotency', { chapters: [] }))).toEqual(ids(search('idempotency')))
  })

  it('filters by content type', () => {
    expect(ids(search('a', { types: ['problem'] }))).toEqual(['ch06-pp-01'])
  })

  it('returns no results for an unknown word or a blank query', () => {
    expect(search('kubernetes')).toEqual([])
    expect(search('')).toEqual([])
    expect(search('   ')).toEqual([])
  })
})

describe('search over the study content', () => {
  it('builds the index once, on first use', async () => {
    const { buildSearchDocuments } = await import('../src/search/buildIndex')
    const { search: searchAll } = await import('../src/search/search')
    const build = vi.mocked(buildSearchDocuments)

    expect(build).not.toHaveBeenCalled()
    searchAll('r')
    searchAll('re')
    searchAll('ret', { chapters: ['ch05'] })
    expect(build).toHaveBeenCalledTimes(1)
  })
})
