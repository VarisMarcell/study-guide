// Story #185: print-friendly chapter pages and flash cards. The content API is
// mocked so real chapter content can't change these tests.
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { routes } from '../src/routes'
import { expectNoA11yViolations } from './a11y'

const fixtures = vi.hoisted(() => {
  const chapter = (id: string, number: number, title: string, cards: number) => ({
    id,
    number,
    title,
    sections: [{ id: 'basics', title: 'Basics' }],
    explanations: [],
    animations: [],
    problems: [],
    flashcards: Array.from({ length: cards }, (_, i) => ({
      id: `${id}-fc-0${i + 1}`,
      chapter: id,
      section: 'basics',
      bookRef: `p. ${10 + i}`,
      front: `${id} question ${i + 1}`,
      back: `${id} answer ${i + 1}`,
    })),
  })
  return [chapter('ch05', 5, 'Exactly Once', 2), chapter('ch06', 6, 'Three of Five', 0)]
})

vi.mock('../src/content/api', async (importOriginal) => {
  const real = await importOriginal<typeof import('../src/content/api')>()
  type Chapters = Parameters<typeof real.createContentApi>[0]
  return { ...real, ...real.createContentApi(fixtures as unknown as Chapters) }
})

function renderPage(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  const { container } = render(<RouterProvider router={router} />)
  return { router, container, user: userEvent.setup() }
}

describe('Print all cards view', () => {
  it('lists every card in the chapter with its question and answer together', async () => {
    const { container } = renderPage('/flashcards?chapter=ch05&print=1')
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Print flash cards')
    expect(screen.getByRole('heading', { level: 2, name: '5. Exactly Once' })).toBeInTheDocument()
    expect(document.title).toBe('Print 5. Exactly Once flash cards – CPTR-495 Study Guide')

    const items = within(within(screen.getByRole('main')).getByRole('list')).getAllByRole(
      'listitem',
    )
    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('5. Exactly Once · Basics · p. 10')
    expect(items[0]).toHaveTextContent('Questionch05 question 1')
    expect(items[0]).toHaveTextContent('Answerch05 answer 1')
    expect(items[1]).toHaveTextContent('ch05 answer 2')

    // No study deck in the print view.
    expect(screen.queryByRole('button', { name: 'Show answer' })).not.toBeInTheDocument()
    await expectNoA11yViolations(container)
  })

  it('opens the print dialog from a button', async () => {
    const print = vi.spyOn(window, 'print').mockImplementation(() => {})
    const { user } = renderPage('/flashcards?chapter=ch05&print=1')
    await user.click(screen.getByRole('button', { name: 'Print these cards' }))
    expect(print).toHaveBeenCalledOnce()
    print.mockRestore()
  })

  it('is reached from the study page and leads back, moving focus to the heading', async () => {
    const { router, user, container } = renderPage('/flashcards?chapter=ch05')
    await user.click(screen.getByRole('link', { name: 'Print all cards in 5. Exactly Once' }))
    expect(router.state.location.search).toBe('?chapter=ch05&print=1')
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
    await expectNoA11yViolations(container)

    await user.click(screen.getByRole('link', { name: 'Back to studying' }))
    expect(router.state.location.search).toBe('?chapter=ch05')
    expect(screen.getByRole('heading', { level: 1, name: 'Flash cards' })).toHaveFocus()
    expect(screen.getByText('Card 1 of 2')).toBeInTheDocument()
  })

  it('keeps the print view when the chapter changes', async () => {
    const { router, user } = renderPage('/flashcards?chapter=ch05&print=1')
    await user.selectOptions(screen.getByRole('combobox', { name: 'Chapter' }), '')
    expect(router.state.location.search).toBe('?print=1')
    expect(screen.getByRole('heading', { level: 2, name: 'All chapters' })).toBeInTheDocument()
  })

  it('says so when the chapter has no cards, and has nothing to print', () => {
    renderPage('/flashcards?chapter=ch06&print=1')
    expect(
      screen.getByText('There are no flash cards for 6. Three of Five yet.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Print these cards' })).toBeDisabled()
  })
})
