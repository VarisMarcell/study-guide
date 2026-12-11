import { useReducer, useState } from 'react'
import Button from '../Button'
import { canGoNext, canGoPrevious, deckReducer, initialDeckState, progressText } from './deck'
import './FlashCardDeck.css'

/**
 * The fields the deck needs from a card. `FlashCard` from src/content/types.ts
 * (#41) has all of them, so a `FlashCard[]` can be passed straight in.
 */
export interface DeckCard {
  id: string
  chapter: string
  section: string
  bookRef?: string
  front: string
  back: string
}

export interface FlashCardDeckProps {
  cards: readonly DeckCard[]
  /**
   * The tag shown on each card. Defaults to its chapter, section and book reference,
   * e.g. "ch05 · idempotency-keys · §5.3". Pages can pass readable titles instead.
   */
  describeCard?: (card: DeckCard) => string
}

function defaultDescribeCard(card: DeckCard): string {
  return [card.chapter, card.section, card.bookRef].filter(Boolean).join(' · ')
}

/**
 * Flash-card study mode (story #99): one card at a time, flip to check the answer,
 * then move on. Built for keyboard, screen reader and phone:
 *
 * - Every control is a real <button>, so Tab, Enter and Space just work.
 * - Only the side you can see is rendered, so a screen reader never reads both.
 * - Focus stays on the button you pressed. A polite live region reads out what
 *   changed: the answer after a flip, or the new card's question.
 * - Previous and Next use aria-disabled at the ends instead of `disabled`, because
 *   a focused button that becomes disabled drops keyboard focus to <body>.
 * - The turn animation only runs when the user hasn't asked for reduced motion.
 *
 * To start over when `cards` changes (e.g. another chapter), give the deck a new
 * `key`, such as the chapter id.
 */
export default function FlashCardDeck({
  cards,
  describeCard = defaultDescribeCard,
}: FlashCardDeckProps) {
  const [state, dispatch] = useReducer(deckReducer, initialDeckState)
  const [announcement, setAnnouncementText] = useState('')

  // Screen readers skip a live region whose text didn't change, so a repeated
  // message (pressing Next twice on the last card) gets an invisible trailing space.
  function setAnnouncement(message: string) {
    setAnnouncementText((current) => (current === message ? `${message}\u00a0` : message))
  }

  if (cards.length === 0) {
    return <p className="fc-empty">There are no flash cards here yet.</p>
  }

  // Stay in range if the deck gets shorter without a new key.
  const index = Math.min(state.index, cards.length - 1)
  const card = cards[index]
  const view = { ...state, index }
  const hasPrevious = canGoPrevious(view)
  const hasNext = canGoNext(view, cards.length)
  const progress = progressText(index, cards.length)

  function flip() {
    dispatch({ type: 'flip' })
    setAnnouncement(state.flipped ? `Question: ${card.front}` : `Answer: ${card.back}`)
  }

  function goTo(nextIndex: number) {
    setAnnouncement(`${progressText(nextIndex, cards.length)}. Question: ${cards[nextIndex].front}`)
  }

  function previous() {
    if (!hasPrevious) {
      setAnnouncement('This is the first card.')
      return
    }
    dispatch({ type: 'previous' })
    goTo(index - 1)
  }

  function next() {
    if (!hasNext) {
      setAnnouncement('This is the last card.')
      return
    }
    dispatch({ type: 'next', count: cards.length })
    goTo(index + 1)
  }

  return (
    <div className="fc-deck">
      <p className="fc-progress">{progress}</p>

      {/* The key re-mounts the card on every flip or move, which replays the turn animation. */}
      <div
        key={`${card.id}-${state.flipped ? 'back' : 'front'}`}
        className={`fc-card ${state.flipped ? 'fc-card--back' : 'fc-card--front'}`}
        role="group"
        aria-label={`Flash card ${index + 1} of ${cards.length}`}
      >
        <p className="fc-tag">{describeCard(card)}</p>
        <p className="fc-side">{state.flipped ? 'Answer' : 'Question'}</p>
        <p className="fc-text">{state.flipped ? card.back : card.front}</p>
      </div>

      <div className="fc-controls">
        <Button aria-disabled={!hasPrevious} onClick={previous}>
          Previous
        </Button>
        <Button variant="primary" onClick={flip}>
          {state.flipped ? 'Show question' : 'Show answer'}
        </Button>
        <Button aria-disabled={!hasNext} onClick={next}>
          Next
        </Button>
      </div>

      <p className="fc-visually-hidden" aria-live="polite" aria-atomic="true">
        {announcement}
      </p>
    </div>
  )
}
