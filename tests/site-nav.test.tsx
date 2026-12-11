import { renderToString } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import SiteNav from '../src/components/SiteNav'
import { chapterLabel } from '../src/components/chapterLabel'
import { getChapters } from '../src/content/api'

// Structure checks via server rendering. Keyboard behaviour (Escape, focus)
// gets Testing Library tests once #16 lands; it was checked in the browser.
function render(path: string) {
  return renderToString(
    <MemoryRouter initialEntries={[path]}>
      <SiteNav />
    </MemoryRouter>,
  )
}

describe('SiteNav', () => {
  it('links to Home, Practice, Flash cards and Search', () => {
    const html = render('/')
    for (const href of ['/', '/practice', '/flashcards', '/search']) {
      expect(html).toContain(`href="${href}"`)
    }
  })

  it('links to every chapter, Introduction through 11', () => {
    const html = render('/')
    for (const chapter of getChapters()) {
      expect(html).toContain(`href="/chapter/${chapter.id}"`)
    }
    expect(html).toContain('Introduction')
    expect(html).toContain('5. Exactly Once')
  })

  it('has Menu and Chapters disclosure buttons, closed by default', () => {
    const html = render('/')
    const buttons = [...html.matchAll(/<button[^>]*>/g)].map((m) => m[0])
    expect(buttons).toHaveLength(2)
    for (const button of buttons) {
      expect(button).toContain('type="button"')
      expect(button).toContain('aria-expanded="false"')
      const controls = button.match(/aria-controls="([^"]+)"/)?.[1]
      expect(controls).toBeTruthy()
      expect(html).toContain(`id="${controls}"`)
    }
    expect(html).toMatch(/>.*Menu<\/button>/)
    expect(html).toMatch(/>Chapters.*<\/button>/)
  })

  it('marks the current chapter with aria-current', () => {
    const html = render('/chapter/ch05')
    expect(html).toMatch(/<a aria-current="page"[^>]*href="\/chapter\/ch05"/)
    expect(html.match(/aria-current="page"/g)).toHaveLength(1)
  })
})

describe('chapterLabel', () => {
  it('numbers chapters but not the Introduction', () => {
    expect(chapterLabel(0, 'Introduction')).toBe('Introduction')
    expect(chapterLabel(11, 'The Unreviewed Grant')).toBe('11. The Unreviewed Grant')
  })
})
