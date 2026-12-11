import { renderToString } from 'react-dom/server'
import { MemoryRouter, useRoutes } from 'react-router'
import { describe, expect, it } from 'vitest'
import { pageTitle } from '../src/components/usePageTitle'
import { routes } from '../src/routes'

// Server-renders a route so we can check the page structure without a DOM.
// Behaviour that needs a browser (focus on route change, document.title) gets
// Testing Library tests once #16 lands, and axe checks once #17 lands.
function App() {
  return useRoutes(routes)
}

function render(path: string) {
  return renderToString(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

const paths = ['/', '/chapter/ch05', '/practice', '/flashcards', '/search', '/no-such-page']

describe('Layout', () => {
  it.each(paths)('%s has header, nav, main and footer landmarks', (path) => {
    const html = render(path)
    expect(html).toContain('<header')
    expect(html).toMatch(/<nav aria-label="Main"/)
    expect(html).toMatch(/<main id="main"/)
    expect(html).toContain('<footer')
  })

  it.each(paths)('%s has exactly one <h1>, inside <main>', (path) => {
    const html = render(path)
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'))
    expect(main).toMatch(/<h1[\s>]/)
  })

  it.each(paths)('%s has exactly one <main>', (path) => {
    expect(render(path).match(/<main[\s>]/g)).toHaveLength(1)
  })

  it('makes the skip link the first focusable element', () => {
    const html = render('/practice')
    const firstFocusable = html.match(/<(a|button|input|select|textarea)\b[^>]*>/)?.[0]
    expect(firstFocusable).toContain('class="skip-link"')
    expect(html).toContain('Skip to main content')
  })

  it('marks the current page in the nav with aria-current', () => {
    const html = render('/flashcards')
    expect(html).toMatch(/<a aria-current="page"[^>]*href="\/flashcards"/)
    expect(html.match(/aria-current="page"/g)).toHaveLength(1)
  })

  it('does not mark Home as current on other pages', () => {
    const html = render('/search')
    expect(html).not.toMatch(/<a aria-current="page"[^>]*href="\/"/)
  })
})

describe('pageTitle', () => {
  it('uses the site title alone on the home page', () => {
    expect(pageTitle()).toBe('CPTR-495 Study Guide')
  })

  it('puts the page name first on other pages', () => {
    expect(pageTitle('Flash cards')).toBe('Flash cards – CPTR-495 Study Guide')
  })
})
