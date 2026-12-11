// Story #212: fixes from the search and filter audit.
// - Opening an explanation result lands on its section, not the chapter's <h1>.
// - On a phone, Escape closes the chapter filter, like the header search box.
// api.ts is mocked with fixture chapters, so these tests never depend on real content.
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import type { Chapter, ChapterId } from '../src/content/types'
import { routes } from '../src/routes'
import { expectNoA11yViolations } from './a11y'

function chapter(id: ChapterId, number: number, title: string, topic: string): Chapter {
  return {
    id,
    number,
    title,
    sections: [
      { id: 'first', title: 'First section' },
      { id: 'second', title: 'Second section' },
    ],
    explanations: [
      { id: `${id}-ex-01`, chapter: id, section: 'first', title: 'Opening', body: 'Intro text.' },
      {
        id: `${id}-ex-02`,
        chapter: id,
        section: 'second',
        title: `${topic} explained`,
        body: `All about ${topic}.`,
      },
    ],
    animations: [],
    problems: [],
    flashcards: [],
  }
}

vi.mock('../src/content/api', async () => {
  const actual = await vi.importActual<typeof import('../src/content/api')>('../src/content/api')
  return {
    ...actual,
    ...actual.createContentApi([
      chapter('intro', 0, 'Fixture Intro', 'velocity'),
      chapter('ch05', 5, 'Fixture Five', 'quorum'),
    ]),
  }
})

function renderApp(path: string) {
  const user = userEvent.setup()
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  const view = render(<RouterProvider router={router} />)
  return { user, router, ...view }
}

describe('opening a search result', () => {
  it('moves focus to the section the result is in, not the chapter title', async () => {
    const { user, container } = renderApp('/search?q=quorum')
    await user.click(screen.getByRole('link', { name: 'quorum explained' }))

    const section = await screen.findByRole('heading', { level: 2, name: 'Second section' })
    expect(section).toHaveAttribute('id', 'ch05-second')
    expect(section).toHaveFocus()
    await expectNoA11yViolations(container)
  })

  it('does the same when the link is opened directly, e.g. in a new tab', async () => {
    renderApp('/chapter/ch05#ch05-second')
    const section = await screen.findByRole('heading', { level: 2, name: 'Second section' })
    await waitFor(() => expect(section).toHaveFocus())
  })

  it('still focuses the <h1> for links without a section, or with one that is not there', async () => {
    const { router } = renderApp('/')
    await router.navigate('/chapter/ch05')
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toHaveFocus())
    await router.navigate('/chapter/intro#no-such-section')
    await waitFor(() =>
      expect(
        screen.getByRole('heading', { level: 1, name: /Fixture Intro|Introduction/ }),
      ).toHaveFocus(),
    )
  })
})

describe('chapter filter on a phone', () => {
  it('closes with Escape and returns focus to its button', async () => {
    const { user, container } = renderApp('/search?q=quorum')
    const toggle = screen.getByRole('button', { name: /^Chapters:/ })

    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    screen.getByRole('checkbox', { name: /All chapters/ }).focus()

    await user.keyboard('{Escape}')
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(toggle).toHaveFocus()
    await expectNoA11yViolations(container)
  })

  it('leaves focus alone on Escape when it is already closed', async () => {
    const { user } = renderApp('/search?q=quorum')
    const box = screen.getByRole('checkbox', { name: /All chapters/ })
    box.focus()
    await user.keyboard('{Escape}')
    expect(box).toHaveFocus()
  })
})
