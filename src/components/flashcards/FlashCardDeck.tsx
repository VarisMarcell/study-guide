import { useReducer, useRef, useState } from 'react'
import type { CardStatus } from '../../progress/store'
import Button from '../Button'
import { useAnnounce } from '../useAnnounce'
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
  /** How the student marked a card, if at all. Shown on the card in words (#178). */
  statusOf?: (id: string) => CardStatus | undefined
  /**
   * Called when the student marks a card "Got it" or "Still learning" (#178).
   * Without it, the deck has no marking buttons.
   */
  onMark?: (id: string, status: CardStatus) => void
  /**
   * Open at this card (0-based), question up, instead of the first, e.g. from a
   * search result (#234). The card is then marked so the Layout focuses it on
   * arrival. Out of range starts at the first card, unmarked.
   */
  startIndex?: number
}

/** The words for each mark, used on the card, the buttons and announcements. */
const MARK_LABEL: Record<CardStatus, string> = {
  'got-it': 'Got it',
  'still-learning': 'Still learning',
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
 * - Focus stays on the button you pressed. The shared announcer (`useAnnounce()`,
 *   #28) reads out what changed: the answer after a flip, or the new card's
 *   question. It also re-reads a repeated message, like "This is the last card."
 * - Previous and Next use aria-disabled at the ends instead of `disabled`, because
 *   a focused button that becomes disabled drops keyboard focus to <body>.
 * - The turn animation only runs when the user hasn't asked for reduced motion.
 * - With `onMark` (#178), "Got it" and "Still learning" appear once the answer
 *   shows. Choosing one saves it and moves to the next card in one step, with one
 *   announcement. Those buttons disappear with the answer, so focus moves to the
 *   flip button instead of dropping to <body>.
 *
 * To start over when `cards` changes (e.g. another chapter), give the deck a new
 * `key`, such as the chapter id.
 */
export default function FlashCardDeck({
  cards,
  describeCard = defaultDescribeCard,
  statusOf,
  onMark,
  startIndex = 0,
}: FlashCardDeckProps) {
  const opened = startIndex >= 0 && startIndex < cards.length
  const [state, dispatch] = useReducer(deckReducer, opened ? startIndex : 0, (i) => ({
    ...initialDeckState,
    index: i,
  }))
  // Only the first card shown, before any flip or move, is the one that was asked for.
  const [arrived] = useState(opened)
  const setAnnouncement = useAnnounce()
  const deckRef = useRef<HTMLDivElement>(null)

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

  function goTo(nextIndex: number, before = '') {
    setAnnouncement(
      `${before}${progressText(nextIndex, cards.length)}. Question: ${cards[nextIndex].front}`,
    )
  }

  function mark(status: CardStatus) {
    onMark?.(card.id, status)
    const marked = `Marked ${MARK_LABEL[status]}. `
    if (!hasNext) {
      // Stay on the last card with its answer showing, so focus stays put.
      setAnnouncement(`${marked}That was the last card.`)
      return
    }
    dispatch({ type: 'next', count: cards.length })
    goTo(index + 1, marked)
    // The marking buttons go away with the answer; keep focus in the deck.
    deckRef.current?.querySelector<HTMLButtonElement>('.fc-flip')?.focus()
  }

  const status = statusOf?.(card.id)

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
    <div className="fc-deck" ref={deckRef}>
      <p className="fc-progress">{progress}</p>

      {/* The key re-mounts the card on every flip or move, which replays the turn animation. */}
      <div
        key={`${card.id}-${state.flipped ? 'back' : 'front'}`}
        className={`fc-card ${state.flipped ? 'fc-card--back' : 'fc-card--front'}`}
        role="group"
        aria-label={`Flash card ${index + 1} of ${cards.length}`}
        data-arrival-focus={arrived && index === startIndex && !state.flipped ? '' : undefined}
      >
        <p className="fc-tag">{describeCard(card)}</p>
        {status && (
          // Words and an icon, not just a color, say how the card is marked.
          <p className={`fc-status fc-status--${status}`}>
            <span aria-hidden="true">{status === 'got-it' ? '✓ ' : '↻ '}</span>
            Marked: {MARK_LABEL[status]}
          </p>
        )}
        <p className="fc-side">{state.flipped ? 'Answer' : 'Question'}</p>
        <p className="fc-text">{state.flipped ? card.back : card.front}</p>
      </div>

      <div className="fc-controls">
        <Button aria-disabled={!hasPrevious} onClick={previous}>
          Previous
        </Button>
        <Button variant="primary" className="fc-flip" onClick={flip}>
          {state.flipped ? 'Show question' : 'Show answer'}
        </Button>
        <Button aria-disabled={!hasNext} onClick={next}>
          Next
        </Button>
      </div>

      {onMark && state.flipped && (
        <div className="fc-controls fc-mark-controls" role="group" aria-label="How did you do?">
          <Button onClick={() => mark('got-it')}>{MARK_LABEL['got-it']}</Button>
          <Button onClick={() => mark('still-learning')}>{MARK_LABEL['still-learning']}</Button>
        </div>
      )}
    </div>
  )
}
