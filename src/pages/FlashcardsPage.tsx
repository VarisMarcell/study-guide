import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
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

/** `&print=1` shows every card with its answer, laid out for paper (#185). */
const PRINT = '1'

/**
 * Flash-card study mode (story #100): pick a chapter, or all chapters, and study
 * its cards with the deck from #99. The choice lives in the URL
 * (`#/flashcards?chapter=ch05`), so links and refreshes keep it.
 *
 * Story #178 adds marking cards "Got it" or "Still learning" (saved with
 * `useStudyProgress()`) and a toggle to study only the cards not marked
 * "Got it", kept in the URL as `&only=learning`.
 *
 * Story #185 adds a print view, `&print=1`: every card in the chosen chapter
 * with its question and answer together, and a button that opens the
 * browser's print dialog. src/styles/print.css hides the controls on paper.
 */
export default function FlashcardsPage() {
  const [params, setParams] = useSearchParams()
  const requested = params.get('chapter') ?? undefined
  const chapterId = isChapterId(requested) ? requested : undefined
  const onlyLearning = params.get('only') === ONLY_LEARNING
  const printView = params.get('print') === PRINT
  const chapter = getChapter(chapterId)
  const label = chapter ? chapterLabel(chapter.number, chapter.title) : undefined
  const cardsName = label ? `${label} flash cards` : 'flash cards'
  usePageTitle(printView ? `Print ${cardsName}` : label ? cardsName : 'Flash cards')
  const { progress } = useStudyProgress()
  const announce = useAnnounce()
  const toggleRef = useRef<HTMLInputElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const shownView = useRef(printView)

  // Switching between studying and printing replaces the whole page, so treat
  // it like a new page: move focus to the heading, as the Layout does (#22).
  useEffect(() => {
    if (shownView.current === printView) return
    shownView.current = printView
    const heading = headingRef.current
    heading?.setAttribute('tabindex', '-1')
    heading?.focus()
  }, [printView])

  const cards = getFlashcards(chapterId)

  function update(next: { chapter?: string; onlyLearning: boolean }) {
    setParams(query({ ...next, print: printView }), { replace: true })
  }

  if (printView) {
    return (
      <>
        <h1 ref={headingRef}>Print flash cards</h1>
        <h2 className="fc-print-chapter">{label ?? 'All chapters'}</h2>

        <div className="fc-page-filter">
          <label htmlFor="fc-chapter">Chapter</label>
          <ChapterSelect
            value={chapterId}
            onChange={(next) => update({ chapter: next, onlyLearning: false })}
          />
        </div>

        <div className="fc-page-print-actions">
          <Button variant="primary" onClick={() => window.print()} disabled={cards.length === 0}>
            Print these cards
          </Button>
          <Link
            to={{
              search: `?${new URLSearchParams(query({ chapter: chapterId, onlyLearning: false, print: false }))}`,
            }}
          >
            Back to studying
          </Link>
        </div>

        {cards.length === 0 ? (
          <p>
            {label ? `There are no flash cards for ${label} yet.` : 'There are no flash cards yet.'}
          </p>
        ) : (
          <PrintCards cards={cards} />
        )}
      </>
    )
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
      <h1 ref={headingRef}>Flash cards</h1>

      <div className="fc-page-filter">
        <label htmlFor="fc-chapter">Chapter</label>
        <ChapterSelect
          value={chapterId}
          onChange={(next) => update({ chapter: next, onlyLearning })}
        />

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
        />
      )}

      {cards.length > 0 && (
        <p className="fc-page-print-link">
          <Link
            to={{
              search: `?${new URLSearchParams(query({ chapter: chapterId, onlyLearning: false, print: true }))}`,
            }}
          >
            Print all cards
            {label ? ` in ${label}` : ''}
          </Link>
        </p>
      )}
    </>
  )
}

/** The page's URL query for a chapter, filter and view. */
function query(next: { chapter?: string; onlyLearning: boolean; print: boolean }) {
  const result: Record<string, string> = {}
  if (next.chapter) result.chapter = next.chapter
  if (next.onlyLearning) result.only = ONLY_LEARNING
  if (next.print) result.print = PRINT
  return result
}

function ChapterSelect({
  value,
  onChange,
}: {
  value: string | undefined
  onChange: (chapter: string) => void
}) {
  return (
    <select id="fc-chapter" value={value ?? ''} onChange={(event) => onChange(event.target.value)}>
      <option value="">All chapters</option>
      {getChapters().map((c) => (
        <option key={c.id} value={c.id}>
          {chapterLabel(c.number, c.title)}
        </option>
      ))}
    </select>
  )
}

/**
 * Every card at once, question and answer together, for printing (#185). A
 * numbered list, so a screen reader says how many cards there are.
 */
function PrintCards({ cards }: { cards: readonly DeckCard[] }) {
  return (
    <ol className="fc-print-list">
      {cards.map((card) => (
        <li key={card.id} className="fc-print-card">
          <p className="fc-print-tag">{describeCard(card)}</p>
          <dl>
            <dt>Question</dt>
            <dd>{card.front}</dd>
            <dt>Answer</dt>
            <dd>{card.back}</dd>
          </dl>
        </li>
      ))}
    </ol>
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
}: {
  cards: readonly DeckCard[]
  onlyLearning: boolean
  onShowAll: () => void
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
