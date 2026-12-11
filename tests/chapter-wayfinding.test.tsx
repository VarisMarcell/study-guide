// Story #182: "On this page" section list and previous/next chapter links.
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getChapter } from '../src/content/api'
import { routes } from '../src/routes'
import { expectNoA11yViolations } from './a11y'

// jsdom has no layout, so scrolling is a no-op we can spy on.
const scrollIntoView = vi.fn()
beforeEach(() => {
  Element.prototype.scrollIntoView = scrollIntoView
})
afterEach(() => {
  scrollIntoView.mockReset()
})

function renderChapter(id: string) {
  const router = createMemoryRouter(routes, { initialEntries: [`/chapter/${id}`] })
  const view = render(<RouterProvider router={router} />)
  return { ...view, router }
}

describe('On this page', () => {
  it('lists every section of the chapter, in order', () => {
    renderChapter('ch05')
    const toc = screen.getByRole('navigation', { name: 'On this page' })
    const links = within(toc).getAllByRole('link')
    expect(links.map((l) => l.textContent)).toEqual(
      getChapter('ch05')!.sections.map((s) => s.title),
    )
  })

  it('comes before the first section in the DOM', () => {
    renderChapter('ch05')
    const toc = screen.getByRole('navigation', { name: 'On this page' })
    const firstSection = screen.getByRole('heading', { level: 2, name: 'Races' })
    expect(
      toc.compareDocumentPosition(firstSection) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy()
  })

  it('jumps to and focuses the section heading without changing the route', async () => {
    const user = userEvent.setup()
    const { router } = renderChapter('ch05')
    const toc = screen.getByRole('navigation', { name: 'On this page' })

    await user.click(within(toc).getByRole('link', { name: 'The outbox' }))

    const heading = screen.getByRole('heading', { level: 2, name: 'The outbox' })
    expect(heading).toHaveFocus()
    expect(scrollIntoView).toHaveBeenCalledWith({ block: 'start', behavior: 'instant' })
    expect(router.state.location.pathname).toBe('/chapter/ch05')
  })

  it('works from the keyboard', async () => {
    const user = userEvent.setup()
    renderChapter('ch05')
    const link = within(screen.getByRole('navigation', { name: 'On this page' })).getByRole(
      'link',
      { name: 'Idempotency keys' },
    )
    link.focus()
    await user.keyboard('{Enter}')
    expect(screen.getByRole('heading', { level: 2, name: 'Idempotency keys' })).toHaveFocus()
  })

  it('links point at the chapter route, so copying or opening in a new tab still works', () => {
    renderChapter('ch05')
    const toc = screen.getByRole('navigation', { name: 'On this page' })
    for (const link of within(toc).getAllByRole('link')) {
      expect(link).toHaveAttribute('href', '/chapter/ch05')
    }
  })
})

describe('Previous and next chapter', () => {
  function pager() {
    return screen.getByRole('navigation', { name: 'Previous and next chapter' })
  }

  it('links to both neighbours with their names', () => {
    renderChapter('ch05')
    const previous = within(pager()).getByRole('link', { name: /Previous chapter/ })
    const next = within(pager()).getByRole('link', { name: /Next chapter/ })
    expect(previous).toHaveAccessibleName('Previous chapter 4. Code to Production')
    expect(previous).toHaveAttribute('href', '/chapter/ch04')
    expect(next).toHaveAccessibleName('Next chapter 6. Three of Five')
    expect(next).toHaveAttribute('href', '/chapter/ch06')
  })

  it('has no previous link on the Introduction', () => {
    renderChapter('intro')
    expect(within(pager()).queryByRole('link', { name: /Previous chapter/ })).toBeNull()
    expect(within(pager()).getByRole('link', { name: /Next chapter/ })).toHaveAttribute(
      'href',
      '/chapter/ch01',
    )
  })

  it('has no next link on Chapter 11', () => {
    renderChapter('ch11')
    expect(within(pager()).queryByRole('link', { name: /Next chapter/ })).toBeNull()
    expect(within(pager()).getByRole('link', { name: /Previous chapter/ })).toHaveAttribute(
      'href',
      '/chapter/ch10',
    )
  })

  it('goes to the next chapter and focuses its heading', async () => {
    const user = userEvent.setup()
    const { router } = renderChapter('ch05')
    await user.click(within(pager()).getByRole('link', { name: /Next chapter/ }))
    expect(router.state.location.pathname).toBe('/chapter/ch06')
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Chapter 6: Three of Five')
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
  })
})

describe('accessibility', () => {
  it.each(['intro', 'ch05', 'ch11'])('chapter %s passes axe', async (id) => {
    const { container } = renderChapter(id)
    await expectNoA11yViolations(container)
  })
})

// Story #207: the last sections of a short page can still reach the top.
describe('room to scroll the last sections to the top', () => {
  // jsdom has no layout, so fake one: the page is `pageHeight` tall in a
  // 700 px window, and every heading sits at `headingTop`.
  function fakeLayout(pageHeight: number, headingTop: number) {
    vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockReturnValue(pageHeight)
    vi.spyOn(window, 'innerHeight', 'get').mockReturnValue(700)
    vi.spyOn(HTMLHeadingElement.prototype, 'getBoundingClientRect').mockReturnValue({
      top: headingTop,
    } as DOMRect)
  }
  afterEach(() => {
    vi.restoreAllMocks()
  })

  function room(container: HTMLElement) {
    return container.querySelector<HTMLElement>('.chapter-scroll-room')
  }

  it('adds just enough hidden space when the page is too short', async () => {
    const user = userEvent.setup()
    const { container } = renderChapter('ch05')
    expect(room(container)).toBeNull()

    // Page 1500 tall in a 700 window: can scroll to 800, heading needs 1200.
    fakeLayout(1500, 1200)
    const toc = screen.getByRole('navigation', { name: 'On this page' })
    await user.click(within(toc).getByRole('link', { name: 'The outbox' }))

    expect(room(container)).toHaveStyle({ height: '400px' })
    expect(room(container)).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByRole('heading', { level: 2, name: 'The outbox' })).toHaveFocus()
    await expectNoA11yViolations(container)
  })

  it('adds nothing when the section can already reach the top', async () => {
    const user = userEvent.setup()
    const { container } = renderChapter('ch05')
    fakeLayout(5000, 1200)
    const toc = screen.getByRole('navigation', { name: 'On this page' })
    await user.click(within(toc).getByRole('link', { name: 'Races' }))
    expect(room(container)).toBeNull()
  })

  it('starts the next chapter without the extra space', async () => {
    const user = userEvent.setup()
    const { container } = renderChapter('ch05')
    fakeLayout(1500, 1200)
    const toc = screen.getByRole('navigation', { name: 'On this page' })
    await user.click(within(toc).getByRole('link', { name: 'The outbox' }))
    expect(room(container)).not.toBeNull()

    await user.click(screen.getByRole('link', { name: /Next chapter/ }))
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Chapter 6')
    expect(room(container)).toBeNull()
  })
})
