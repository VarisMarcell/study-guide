// Story #99: the flash-card deck with a mouse, a keyboard and a screen reader.
// Uses fixture cards, not real chapter content, so content changes can't break it.
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import FlashCardDeck, { type DeckCard } from '../src/components/flashcards/FlashCardDeck'
import { AnnounceContext } from '../src/components/useAnnounce'

const cards: DeckCard[] = [
  {
    id: 'ch05-fc-01',
    chapter: 'ch05',
    section: 'idempotency-keys',
    bookRef: '§5.3',
    front: 'Front one',
    back: 'Back one',
  },
  { id: 'ch05-fc-02', chapter: 'ch05', section: 'outbox', front: 'Front two', back: 'Back two' },
  { id: 'ch05-fc-03', chapter: 'ch05', section: 'races', front: 'Front three', back: 'Back three' },
]

// Announcements go through the shared announcer (#28); this records them.
// tests/announce.test.tsx checks that the announcer reads them out.
function setup(deck: DeckCard[] = cards) {
  const user = userEvent.setup()
  const announce = vi.fn()
  render(
    <AnnounceContext.Provider value={announce}>
      <FlashCardDeck cards={deck} />
    </AnnounceContext.Provider>,
  )
  return { user, announce }
}

const button = (name: string) => screen.getByRole('button', { name })

describe('FlashCardDeck', () => {
  it('has no live region of its own; it uses the Layout’s shared one (#29)', () => {
    const { container } = render(<FlashCardDeck cards={cards} />)
    expect(container.querySelector('[aria-live], [role="status"], [role="alert"]')).toBeNull()
  })

  it('shows only the front of the first card', () => {
    setup()
    expect(screen.getByText('Card 1 of 3')).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Flash card 1 of 3' })).toBeInTheDocument()
    expect(screen.getByText('Question')).toBeInTheDocument()
    expect(screen.getByText('Front one')).toBeInTheDocument()
    expect(screen.queryByText('Back one')).not.toBeInTheDocument()
  })

  it('uses the shared Button (44×44 px) for every control', () => {
    setup()
    const buttons = screen.getAllByRole('button')
    expect(buttons).toHaveLength(3)
    for (const b of buttons) expect(b).toHaveClass('btn')
    expect(button('Show answer')).toHaveClass('btn--primary')
  })

  it('tags each card with its chapter, section and book reference', () => {
    setup()
    expect(screen.getByText('ch05 · idempotency-keys · §5.3')).toBeInTheDocument()
  })

  it('uses the page’s own tag text when given', () => {
    render(<FlashCardDeck cards={cards} describeCard={(c) => `Tag for ${c.id}`} />)
    expect(screen.getByText('Tag for ch05-fc-01')).toBeInTheDocument()
  })

  it('flips to the answer and back, announcing each side', async () => {
    const { user, announce } = setup()

    await user.click(button('Show answer'))
    expect(screen.getByText('Back one')).toBeInTheDocument()
    expect(screen.queryByText('Front one')).not.toBeInTheDocument()
    expect(screen.getByText('Answer')).toBeInTheDocument()
    expect(announce).toHaveBeenLastCalledWith('Answer: Back one')

    await user.click(button('Show question'))
    expect(screen.getByText('Front one')).toBeInTheDocument()
    expect(screen.queryByText('Back one')).not.toBeInTheDocument()
    expect(announce).toHaveBeenLastCalledWith('Question: Front one')
  })

  it('moves between cards front up, announcing the new card', async () => {
    const { user, announce } = setup()

    await user.click(button('Show answer'))
    await user.click(button('Next'))
    expect(screen.getByText('Card 2 of 3')).toBeInTheDocument()
    expect(screen.getByText('Front two')).toBeInTheDocument()
    expect(screen.queryByText('Back two')).not.toBeInTheDocument()
    expect(announce).toHaveBeenLastCalledWith('Card 2 of 3. Question: Front two')

    await user.click(button('Previous'))
    expect(screen.getByText('Card 1 of 3')).toBeInTheDocument()
    expect(screen.getByText('Front one')).toBeInTheDocument()
  })

  it('marks Previous unavailable on the first card and keeps focus there', async () => {
    const { user, announce } = setup()
    const previous = button('Previous')
    expect(previous).toHaveAttribute('aria-disabled', 'true')
    expect(button('Next')).toHaveAttribute('aria-disabled', 'false')

    await user.click(previous)
    expect(previous).toHaveFocus()
    expect(screen.getByText('Card 1 of 3')).toBeInTheDocument()
    expect(announce).toHaveBeenLastCalledWith('This is the first card.')
  })

  it('marks Next unavailable on the last card and keeps focus there', async () => {
    const { user, announce } = setup()
    const next = button('Next')
    await user.click(next)
    await user.click(next)
    expect(screen.getByText('Card 3 of 3')).toBeInTheDocument()
    expect(next).toHaveAttribute('aria-disabled', 'true')
    expect(next).toHaveFocus()

    await user.click(next)
    expect(screen.getByText('Card 3 of 3')).toBeInTheDocument()
    expect(announce).toHaveBeenLastCalledWith('This is the last card.')

    // Pressing it again announces it again (the announcer makes sure it's re-read).
    const calls = announce.mock.calls.length
    await user.click(next)
    expect(announce).toHaveBeenCalledTimes(calls + 1)
    expect(announce).toHaveBeenLastCalledWith('This is the last card.')
  })

  it('works with only a keyboard', async () => {
    const { user } = setup()

    await user.tab()
    expect(button('Previous')).toHaveFocus()
    await user.tab()
    expect(button('Show answer')).toHaveFocus()

    await user.keyboard('{Enter}')
    expect(screen.getByText('Back one')).toBeInTheDocument()
    // Focus stays on the flip button, whose label now says what it will do next.
    expect(button('Show question')).toHaveFocus()

    await user.tab()
    expect(button('Next')).toHaveFocus()
    await user.keyboard(' ')
    expect(screen.getByText('Card 2 of 3')).toBeInTheDocument()
    expect(button('Next')).toHaveFocus()
  })

  it('handles a one-card deck', () => {
    setup(cards.slice(0, 1))
    expect(screen.getByText('Card 1 of 1')).toBeInTheDocument()
    expect(button('Previous')).toHaveAttribute('aria-disabled', 'true')
    expect(button('Next')).toHaveAttribute('aria-disabled', 'true')
  })

  it('shows a message when there are no cards', () => {
    setup([])
    expect(screen.getByText('There are no flash cards here yet.')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('starts over at card 1 when given a new key', async () => {
    const user = userEvent.setup()
    const { rerender } = render(<FlashCardDeck key="ch05" cards={cards} />)
    await user.click(button('Next'))
    expect(screen.getByText('Card 2 of 3')).toBeInTheDocument()

    rerender(<FlashCardDeck key="ch06" cards={cards} />)
    expect(screen.getByText('Card 1 of 3')).toBeInTheDocument()
  })
})
