import { useRef, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import Button from '../components/Button'
import FlashCardDeck, { type DeckCard } from '../components/flashcards/FlashCardDeck'
import { chapterLabel } from '../components/chapterLabel'
import { useAnnounce } from '../components/useAnnounce'
import { usePageTitle } from '../components/usePageTitle'
import { getChapter, getChapters, getFlashcards, isChapterId } from '../content/api'
import type { StudyProgress } from '../progress/store'
import { useStudyProgress } from '../progress/useStudyProgress'
import './FlashcardsPage.css'

/** The URL value for "Only cards I'm still learning" (#178). */
const ONLY_LEARNING = 'learning'

/**
 * Flash-card study mode (story #100): pick a chapter, or all chapters, and study
 * its cards with the deck from #99. The choice lives in the URL
 * (`#/flashcards?chapter=ch05`), so links and refreshes keep it.
 *
 * Story #178 adds marking cards "Got it" or "Still learning" (saved with
 * `useStudyProgress()`) and a toggle to study only the cards not marked
 * "Got it", kept in the URL as `&only=learning`.
 *
 * A card id after `#` (`#/flashcards?chapter=ch05#ch05-fc-07`, from search,
 * #234) opens the deck at that card; the Layout then focuses it.
 */
export default function FlashcardsPage() {
  const [params, setParams] = useSearchParams()
  const linkedId = decodeURIComponent(useLocation().hash.slice(1))
  const requested = params.get('chapter') ?? undefined
  const chapterId = isChapterId(requested) ? requested : undefined
  const onlyLearning = params.get('only') === ONLY_LEARNING
  const chapter = getChapter(chapterId)
  const label = chapter ? chapterLabel(chapter.number, chapter.title) : undefined
  usePageTitle(label ? `${label} flash cards` : 'Flash cards')
  const { progress } = useStudyProgress()
  const announce = useAnnounce()
  const toggleRef = useRef<HTMLInputElement>(null)

  const cards = getFlashcards(chapterId)

  function update(next: { chapter?: string; onlyLearning: boolean }) {
    const query: Record<string, string> = {}
    if (next.chapter) query.chapter = next.chapter
    if (next.onlyLearning) query.only = ONLY_LEARNING
    setParams(query, { replace: true })
  }

  function setOnlyLearning(on: boolean) {
    update({ chapter: chapterId, onlyLearning: on })
    const shown = on ? stillLearning(cards, progress).length : cards.length
    announce(
      on
        ? `Showing ${shown} ${shown === 1 ? 'card' : 'cards'} you're still learning.`
        : `Showing all ${shown} ${shown === 1 ? 'card' : 'cards'}.`,
    )
  }

  function showAll() {
    setOnlyLearning(false)
    // The "Show all cards" button is about to disappear: keep focus on the page.
    toggleRef.current?.focus()
  }

  return (
    <>
      <h1>Flash cards</h1>

      <div className="fc-page-filter">
        <label htmlFor="fc-chapter">Chapter</label>
        <select
          id="fc-chapter"
          value={chapterId ?? ''}
          onChange={(event) => update({ chapter: event.target.value, onlyLearning })}
        >
          <option value="">All chapters</option>
          {getChapters().map((c) => (
            <option key={c.id} value={c.id}>
              {chapterLabel(c.number, c.title)}
            </option>
          ))}
        </select>

        <div className="fc-page-toggle">
          {/* The box sits inside its label, so the whole row is one 44px-tall target. */}
          <label htmlFor="fc-only-learning">
            <input
              ref={toggleRef}
              id="fc-only-learning"
              type="checkbox"
              checked={onlyLearning}
              onChange={(event) => setOnlyLearning(event.target.checked)}
              aria-describedby="fc-only-learning-hint"
            />
            Only cards I'm still learning
          </label>
          <span id="fc-only-learning-hint" className="fc-page-hint">
            Hides cards you marked Got it.
          </span>
        </div>
      </div>

      {cards.length === 0 ? (
        <p>
          {label ? `There are no flash cards for ${label} yet.` : 'There are no flash cards yet.'}
        </p>
      ) : (
        // A new key per chapter or filter starts the deck over at card 1, front up.
        <StudyDeck
          key={`${chapterId ?? 'all'}-${onlyLearning ? ONLY_LEARNING : 'all'}`}
          cards={cards}
          onlyLearning={onlyLearning}
          onShowAll={showAll}
          startAt={linkedId}
        />
      )}
    </>
  )
}

/** Cards not marked "Got it": the ones still being learned, plus any not marked yet. */
function stillLearning<T extends { id: string }>(cards: readonly T[], progress: StudyProgress) {
  return cards.filter((card) => progress.flashcards[card.id]?.status !== 'got-it')
}

/**
 * The deck for one chapter and filter. It picks its cards once, when it opens,
 * so marking a card "Got it" while filtering doesn't pull it out from under the
 * student mid-study; changing the chapter or the filter starts a fresh deck.
 */
function StudyDeck({
  cards,
  onlyLearning,
  onShowAll,
  startAt,
}: {
  cards: readonly DeckCard[]
  onlyLearning: boolean
  onShowAll: () => void
  /** A card id to open at; card 1 if it isn't in this deck. */
  startAt?: string
}) {
  const { progress, markCard } = useStudyProgress()
  const [deck] = useState(() => (onlyLearning ? stillLearning(cards, progress) : cards))

  if (deck.length === 0) {
    return (
      <div className="fc-page-empty">
        <p>You've marked every card here Got it. Nice work!</p>
        <Button onClick={onShowAll}>Show all cards</Button>
      </div>
    )
  }

  return (
    <FlashCardDeck
      cards={deck}
      startIndex={Math.max(
        0,
        deck.findIndex((card) => card.id === startAt),
      )}
      describeCard={describeCard}
      statusOf={(id) => progress.flashcards[id]?.status}
      onMark={markCard}
    />
  )
}

/** "5. Exactly Once · Idempotency keys · p. 92" */
function describeCard(card: DeckCard): string {
  const chapter = getChapter(card.chapter)
  const section = chapter?.sections.find((s) => s.id === card.section)?.title ?? card.section
  const where = chapter ? chapterLabel(chapter.number, chapter.title) : card.chapter
  return [where, section, card.bookRef].filter(Boolean).join(' · ')
}
