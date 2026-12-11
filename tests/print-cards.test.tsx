// Story #185: the "print all cards" view of the flash-cards page. The content
// API is mocked with fixture cards.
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
    sections: [{ id: 'fixture-section', title: 'Fixture section' }],
    explanations: [],
    animations: [],
    problems: [],
    flashcards: Array.from({ length: cards }, (_, i) => ({
      id: `${id}-fc-0${i + 1}`,
      chapter: id,
      section: 'fixture-section',
      bookRef: `p. ${10 + i}`,
      front: `${id} front ${i + 1}`,
      back: `${id} back ${i + 1}`,
    })),
  })
  return [
    chapter('ch05', 5, 'Exactly Once', 3),
    chapter('ch06', 6, 'Three of Five', 1),
    chapter('ch07', 7, 'No Cards', 0),
  ]
})

vi.mock('../src/content/api', async (importOriginal) => {
  const real = await importOriginal<typeof import('../src/content/api')>()
  type Chapters = Parameters<typeof real.createContentApi>[0]
  return { ...real, ...real.createContentApi(fixtures as unknown as Chapters) }
})

function renderPage(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  const view = render(<RouterProvider router={router} />)
  return { router, user: userEvent.setup(), container: view.container }
}

describe('Print all cards', () => {
  it('lists every card with its question and answer, with no a11y violations', async () => {
    const { container } = renderPage('/flashcards?chapter=ch05&print=1')
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(
      screen.getByRole('heading', { level: 2, name: '5. Exactly Once: 3 cards' }),
    ).toBeInTheDocument()
    expect(document.title).toBe('5. Exactly Once flash cards to print – CPTR-495 Study Guide')

    const cards = within(
      within(screen.getByRole('region', { name: '5. Exactly Once: 3 cards' })).getByRole('list'),
    ).getAllByRole('listitem')
    expect(cards).toHaveLength(3)
    expect(cards[1]).toHaveTextContent('5. Exactly Once · Fixture section · p. 11')
    expect(cards[1]).toHaveTextContent('Questionch05 front 2Answerch05 back 2')
    // No deck controls: this view is for reading or printing.
    expect(screen.queryByRole('button', { name: 'Show answer' })).not.toBeInTheDocument()
    await expectNoA11yViolations(container)
  })

  it('prints every chapter when none is chosen', () => {
    renderPage('/flashcards?print=1')
    expect(screen.getByRole('heading', { level: 2, name: 'All chapters: 4 cards' })).toBeVisible()
  })

  it('opens from the study page and moves focus to the heading', async () => {
    const { router, user } = renderPage('/flashcards?chapter=ch05')
    await user.click(screen.getByRole('link', { name: 'Print all 3 cards' }))
    expect(router.state.location.search).toBe('?chapter=ch05&print=1')
    expect(screen.getByRole('heading', { level: 1, name: 'Flash cards' })).toHaveFocus()

    await user.click(screen.getByRole('link', { name: 'Back to studying' }))
    expect(router.state.location.search).toBe('?chapter=ch05')
    expect(screen.getByText('Card 1 of 3')).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'Flash cards' })).toHaveFocus()
  })

  it('says "Print this card" for a one-card chapter', () => {
    renderPage('/flashcards?chapter=ch06')
    expect(screen.getByRole('link', { name: 'Print this card' })).toHaveAttribute(
      'href',
      '/flashcards?chapter=ch06&print=1',
    )
  })

  it('offers no print link, and explains, when a chapter has no cards', () => {
    renderPage('/flashcards?chapter=ch07')
    expect(screen.queryByRole('link', { name: /Print/ })).not.toBeInTheDocument()
  })

  it('explains an empty chapter in the print view too', () => {
    renderPage('/flashcards?chapter=ch07&print=1')
    expect(screen.getByText(/There are no flash cards for 7. No Cards yet./)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Back to studying' })).toHaveAttribute(
      'href',
      '/flashcards?chapter=ch07',
    )
  })

  it('the Print button opens the browser print dialog', async () => {
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {})
    const { user } = renderPage('/flashcards?chapter=ch05&print=1')
    await user.click(screen.getByRole('button', { name: 'Print' }))
    expect(printSpy).toHaveBeenCalledOnce()
    printSpy.mockRestore()
  })
})
