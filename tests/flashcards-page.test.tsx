// Story #100: the flash-card study page, with the content API mocked so real
// chapter content can't change these tests.
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { routes } from '../src/routes'

const fixtures = vi.hoisted(() => {
  const chapter = (id: string, number: number, title: string, sections: string[][], cards = 0) => ({
    id,
    number,
    title,
    sections: sections.map(([sid, stitle]) => ({ id: sid, title: stitle })),
    explanations: [],
    animations: [],
    problems: [],
    flashcards: Array.from({ length: cards }, (_, i) => ({
      id: `${id}-fc-0${i + 1}`,
      chapter: id,
      section: sections[0][0],
      bookRef: `p. ${90 + i}`,
      front: `${id} front ${i + 1}`,
      back: `${id} back ${i + 1}`,
    })),
  })
  return [
    chapter('ch05', 5, 'Exactly Once', [['idempotency-keys', 'Idempotency keys']], 2),
    chapter('ch06', 6, 'Three of Five', [['quorums', 'Quorums']], 0),
    chapter(
      'ch07',
      7,
      'The Contract Is the Architecture',
      [['contract-tests', 'Contract tests']],
      1,
    ),
  ]
})

vi.mock('../src/content/api', async (importOriginal) => {
  const real = await importOriginal<typeof import('../src/content/api')>()
  // The fixtures are plain objects shaped like Chapter.
  type Chapters = Parameters<typeof real.createContentApi>[0]
  return { ...real, ...real.createContentApi(fixtures as unknown as Chapters) }
})

function renderPage(path = '/flashcards') {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return { router, user: userEvent.setup() }
}

const chapterSelect = () => screen.getByRole('combobox', { name: 'Chapter' })

describe('FlashcardsPage', () => {
  it('studies every chapter by default', () => {
    renderPage()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(chapterSelect()).toHaveValue('')
    expect(screen.getByText('Card 1 of 3')).toBeInTheDocument()
    expect(document.title).toBe('Flash cards – CPTR-495 Study Guide')
  })

  it('offers All chapters plus every chapter, in book order', () => {
    renderPage()
    // Only the chapter select's options: the footer has a theme select too (#184).
    const options = within(chapterSelect())
      .getAllByRole('option')
      .map((o) => o.textContent)
    expect(options).toEqual([
      'All chapters',
      '5. Exactly Once',
      '6. Three of Five',
      '7. The Contract Is the Architecture',
    ])
  })

  it('opens the chapter named in the URL', () => {
    renderPage('/flashcards?chapter=ch05')
    expect(chapterSelect()).toHaveValue('ch05')
    expect(screen.getByText('Card 1 of 2')).toBeInTheDocument()
    expect(screen.getByText('ch05 front 1')).toBeInTheDocument()
    expect(document.title).toBe('5. Exactly Once flash cards – CPTR-495 Study Guide')
  })

  it('opens at the card named in the URL, as search results link (#234)', () => {
    renderPage('/flashcards?chapter=ch05&item=ch05-fc-02')
    expect(screen.getByText('Card 2 of 2')).toBeInTheDocument()
    expect(screen.getByText('ch05 front 2')).toBeInTheDocument()
  })

  it('finds the card when studying all chapters', () => {
    renderPage('/flashcards?item=ch07-fc-01')
    expect(screen.getByText('Card 3 of 3')).toBeInTheDocument()
    expect(screen.getByText('ch07 front 1')).toBeInTheDocument()
  })

  it('starts at card 1 for a card that isn’t in the deck', () => {
    renderPage('/flashcards?chapter=ch05&item=ch99-fc-01')
    expect(screen.getByText('Card 1 of 2')).toBeInTheDocument()
  })

  it('tags cards with readable chapter and section names and the page', () => {
    renderPage('/flashcards?chapter=ch05')
    expect(screen.getByText('5. Exactly Once · Idempotency keys · p. 90')).toBeInTheDocument()
  })

  it('keeps the chosen chapter in the URL and starts it at card 1', async () => {
    const { router, user } = renderPage('/flashcards?chapter=ch05')
    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByText('Card 2 of 2')).toBeInTheDocument()

    await user.selectOptions(chapterSelect(), 'ch07')
    expect(router.state.location.search).toBe('?chapter=ch07')
    expect(screen.getByText('Card 1 of 1')).toBeInTheDocument()
    expect(screen.getByText('ch07 front 1')).toBeInTheDocument()

    await user.selectOptions(chapterSelect(), '')
    expect(router.state.location.search).toBe('')
    expect(screen.getByText('Card 1 of 3')).toBeInTheDocument()
  })

  it('says so when a chapter has no cards yet', () => {
    renderPage('/flashcards?chapter=ch06')
    expect(
      screen.getByText('Coming soon: there are no flash cards for 6. Three of Five yet.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Show answer' })).not.toBeInTheDocument()
    // Story #186: suggests a chapter that has cards.
    expect(screen.getByRole('link', { name: 'Chapter 5: Exactly Once' })).toHaveAttribute(
      'href',
      '/flashcards?chapter=ch05',
    )
  })

  it('ignores an unknown chapter in the URL', () => {
    renderPage('/flashcards?chapter=ch99')
    expect(chapterSelect()).toHaveValue('')
    expect(screen.getByText('Card 1 of 3')).toBeInTheDocument()
  })

  it('can be used with only a keyboard', async () => {
    const { user } = renderPage('/flashcards?chapter=ch05')
    chapterSelect().focus()
    await user.tab()
    expect(screen.getByRole('checkbox', { name: "Only cards I'm still learning" })).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('link', { name: 'Print all 2 cards' })).toHaveFocus() // #185
    await user.tab()
    expect(screen.getByRole('button', { name: 'Previous' })).toHaveFocus()
    await user.tab()
    await user.keyboard('{Enter}')
    expect(screen.getByText('ch05 back 1')).toBeInTheDocument()
  })
})
