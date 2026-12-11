import { renderToString } from 'react-dom/server'
import { MemoryRouter, useRoutes } from 'react-router'
import { describe, expect, it } from 'vitest'
import { getChapters } from '../src/content/api'
import { routes } from '../src/routes'

function App() {
  return useRoutes(routes)
}

const html = renderToString(
  <MemoryRouter initialEntries={['/']}>
    <App />
  </MemoryRouter>,
)
const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'))

describe('HomePage', () => {
  it('has one h1 and an h2 per chapter, in book order', () => {
    expect(main.match(/<h1[\s>]/g)).toHaveLength(1)
    const headings = [...main.matchAll(/<h2[^>]*><a[^>]*>([^<]+)<\/a><\/h2>/g)].map((m) => m[1])
    expect(headings).toEqual([
      'Introduction',
      '1. The Price of Speed',
      '2. The Finite Window',
      '3. Idea to Plan',
      '4. Code to Production',
      '5. Exactly Once',
      '6. Three of Five',
      '7. The Contract Is the Architecture',
      '8. Where the Data Lives',
      '9. What You Keep Can Hurt You',
      '10. Someone Else&#x27;s Rows',
      '11. The Unreviewed Grant',
    ])
  })

  it.each(getChapters().map((c) => [c.id] as const))(
    'links %s to its page, practice and flash cards',
    (id) => {
      expect(main).toContain(`href="/chapter/${id}"`)
      expect(main).toContain(`href="/practice?chapter=${id}"`)
      expect(main).toContain(`href="/flashcards?chapter=${id}"`)
    },
  )

  it('lists each chapter’s key topics', () => {
    expect(main).toContain('Idempotency keys')
    expect(main).toContain('Hash pinning')
  })

  it('shows counts against the targets so gaps are visible', () => {
    const counts = [...main.matchAll(/<dt>(\w[\w ]*)<\/dt><dd>([^<]+(?:<!-- -->[^<]+)*)<\/dd>/g)]
    expect(counts.length).toBe(4 * 12)
    // Match any count, not 0: chapters fill up over time and the test must not depend on that.
    expect(main.match(/<dt>Problems<\/dt><dd>\d+(<!-- -->)?\/(<!-- -->)?15<\/dd>/g)).toHaveLength(
      12,
    )
    expect(
      main.match(/<dt>Flash cards<\/dt><dd>\d+(<!-- -->)?\/(<!-- -->)?20<\/dd>/g),
    ).toHaveLength(12)
  })
})
