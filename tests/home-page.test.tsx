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

  it.each(getChapters().map((c) => [c.id, c] as const))(
    'links %s to its page, and to practice and flash cards when it has them',
    (id, chapter) => {
      expect(main).toContain(`href="/chapter/${id}"`)
      // An empty practice or flash-card page isn't worth a link (#181).
      expect(main.includes(`href="/practice?chapter=${id}"`)).toBe(chapter.problems.length > 0)
      expect(main.includes(`href="/flashcards?chapter=${id}"`)).toBe(chapter.flashcards.length > 0)
    },
  )

  it('lists each chapter’s key topics', () => {
    expect(main).toContain('Idempotency keys')
    expect(main).toContain('Hash pinning')
  })

  it('shows student progress, not coverage counts against the targets (#181)', () => {
    // A first visit: nothing answered yet. The CI coverage report (#44) keeps
    // the targets; Home no longer shows "x/15".
    expect(main).not.toMatch(/\d+\/\d+/)
    for (const c of getChapters()) {
      if (c.problems.length > 0)
        expect(main).toContain(`0 of ${c.problems.length} problems answered`)
      if (c.flashcards.length > 0) expect(main).toContain(`0 of ${c.flashcards.length} cards known`)
    }
  })
})
