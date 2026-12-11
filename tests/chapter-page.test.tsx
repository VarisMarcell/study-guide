import { renderToString } from 'react-dom/server'
import { MemoryRouter, useRoutes } from 'react-router'
import { describe, expect, it } from 'vitest'
import { chapterHeading } from '../src/components/chapterLabel'
import ChapterView from '../src/components/ChapterView'
import { getChapter } from '../src/content/api'
import type { Chapter } from '../src/content/types'
import { routes } from '../src/routes'

function App() {
  return useRoutes(routes)
}

function renderRoute(path: string) {
  return renderToString(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

function renderChapter(chapter: Chapter) {
  return renderToString(
    <MemoryRouter>
      <ChapterView chapter={chapter} />
    </MemoryRouter>,
  )
}

const fixture: Chapter = {
  id: 'ch05',
  number: 5,
  title: 'Exactly Once',
  sections: [
    { id: 'idempotency-keys', title: 'Idempotency keys' },
    { id: 'outbox', title: 'The outbox' },
  ],
  explanations: [
    {
      id: 'ch05-ex-01',
      chapter: 'ch05',
      section: 'idempotency-keys',
      title: 'What an idempotency key is',
      body: 'A **client-chosen** ID.\n\n- sent with the request',
    },
  ],
  animations: [
    {
      id: 'ch05-an-01',
      chapter: 'ch05',
      section: 'outbox',
      title: 'The outbox relay',
      description: 'A row is written to the outbox, then a relay publishes it.',
      load: () => new Promise(() => {}),
    },
  ],
  problems: [],
  flashcards: [],
}

describe('chapter page route', () => {
  it('renders a real chapter with its heading', () => {
    const html = renderRoute('/chapter/ch05')
    expect(html).toContain('<h1>Chapter 5: Exactly Once</h1>')
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
  })

  it('shows the not-found page for an unknown chapter id', () => {
    expect(renderRoute('/chapter/ch99')).toContain('<h1>Page not found</h1>')
    expect(renderRoute('/chapter/5')).toContain('<h1>Page not found</h1>')
  })

  // Chapter 5 has no explanations or animations yet. (The Introduction was the
  // example here until its animations were registered in #27.)
  it('works with an empty chapter stub', () => {
    const html = renderRoute('/chapter/ch05')
    expect(html).toMatch(/<h1>[^<]*Exactly Once<\/h1>/)
    expect(html).toContain('Coming soon')
  })
})

describe('ChapterView', () => {
  it('has an h2 for every section, labelling its <section>', () => {
    const html = renderChapter(fixture)
    expect(html).toContain('<h2 id="ch05-idempotency-keys">Idempotency keys</h2>')
    expect(html).toContain('aria-labelledby="ch05-outbox"')
    expect(html.match(/<h2[\s>]/g)).toHaveLength(2)
  })

  it('renders explanations under their section as h3 + Markdown', () => {
    const html = renderChapter(fixture)
    const section = html.slice(html.indexOf('ch05-idempotency-keys'), html.indexOf('ch05-outbox'))
    expect(section).toContain('<h3>What an idempotency key is</h3>')
    expect(section).toContain('<strong>client-chosen</strong>')
    expect(section).toContain('<li>sent with the request</li>')
  })

  it('shows an animation’s title and text description while it loads', () => {
    const html = renderChapter(fixture)
    const outbox = html.slice(html.indexOf('ch05-outbox'))
    expect(outbox).toContain('The outbox relay')
    expect(outbox).toContain('A row is written to the outbox, then a relay publishes it.')
  })

  it('links to this chapter’s practice problems and flash cards', () => {
    const html = renderChapter(fixture)
    expect(html).toContain('href="/practice?chapter=ch05"')
    expect(html).toContain('href="/flashcards?chapter=ch05"')
  })

  it('says "Coming soon" only in sections without content', () => {
    const html = renderChapter(fixture)
    expect(html.match(/Coming soon/g)).toBeNull()
    const empty = renderChapter({ ...fixture, explanations: [], animations: [] })
    expect(empty.match(/Coming soon\./g)).toHaveLength(2)
  })

  it('uses "Chapter N: Title" headings, and just the title for the Introduction', () => {
    expect(chapterHeading(getChapter('ch11')!)).toBe('Chapter 11: The Unreviewed Grant')
    expect(chapterHeading(getChapter('intro')!)).toBe('Introduction')
  })
})
