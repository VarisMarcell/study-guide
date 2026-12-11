import { useEffect, useRef } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'
import FlashCardDeck, { type DeckCard } from '../components/flashcards/FlashCardDeck'
import PrintableCards from '../components/flashcards/PrintableCards'
import { chapterLabel } from '../components/chapterLabel'
import { usePageTitle } from '../components/usePageTitle'
import { getChapter, getChapters, getFlashcards, isChapterId } from '../content/api'
import './FlashcardsPage.css'

/**
 * Flash-card study mode (story #100): pick a chapter, or all chapters, and study
 * its cards with the deck from #99. The choice lives in the URL
 * (`#/flashcards?chapter=ch05`), so links and refreshes keep it.
 *
 * Story #185: `&print=1` shows every card with its answer, laid out to print.
 */
export default function FlashcardsPage() {
  const [params, setParams] = useSearchParams()
  const requested = params.get('chapter') ?? undefined
  const chapterId = isChapterId(requested) ? requested : undefined
  const chapter = getChapter(chapterId)
  const label = chapter ? chapterLabel(chapter.number, chapter.title) : undefined
  const printing = params.get('print') === '1'
  usePageTitle(`${label ? `${label} flash cards` : 'Flash cards'}${printing ? ' to print' : ''}`)

  const cards = getFlashcards(chapterId)
  const studyPath = chapterId ? `/flashcards?chapter=${chapterId}` : '/flashcards'
  const printPath = chapterId ? `/flashcards?chapter=${chapterId}&print=1` : '/flashcards?print=1'

  // Switching between studying and printing changes only the query, so the
  // Layout doesn't move focus, and the link that was clicked disappears.
  // Links that switch views pass `moveFocus`; put focus on the heading then.
  const { state } = useLocation()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const moveFocus = (state as { moveFocus?: boolean } | null)?.moveFocus === true
  useEffect(() => {
    if (!moveFocus) return
    headingRef.current?.setAttribute('tabindex', '-1')
    headingRef.current?.focus()
  }, [moveFocus, printing])

  if (printing) {
    return (
      <>
        <h1 ref={headingRef}>Flash cards</h1>
        {cards.length === 0 ? (
          <p>
            {label ? `There are no flash cards for ${label} yet.` : 'There are no flash cards yet.'}{' '}
            <Link to={studyPath}>Back to studying</Link>
          </p>
        ) : (
          <PrintableCards
            cards={cards}
            label={label}
            describeCard={describeCard}
            backTo={studyPath}
          />
        )}
      </>
    )
  }

  function chooseChapter(value: string) {
    setParams(value ? { chapter: value } : {}, { replace: true })
  }

  return (
    <>
      <h1 ref={headingRef}>Flash cards</h1>

      <div className="fc-page-filter">
        <label htmlFor="fc-chapter">Chapter</label>
        <select
          id="fc-chapter"
          value={chapterId ?? ''}
          onChange={(event) => chooseChapter(event.target.value)}
        >
          <option value="">All chapters</option>
          {getChapters().map((c) => (
            <option key={c.id} value={c.id}>
              {chapterLabel(c.number, c.title)}
            </option>
          ))}
        </select>
      </div>

      {cards.length > 0 && (
        <p className="fc-page-print no-print">
          <Link to={printPath} state={{ moveFocus: true }}>
            {cards.length === 1 ? 'Print this card' : `Print all ${cards.length} cards`}
          </Link>
        </p>
      )}

      {cards.length === 0 ? (
        <p>
          {label ? `There are no flash cards for ${label} yet.` : 'There are no flash cards yet.'}
        </p>
      ) : (
        // A new key per chapter starts the deck over at card 1, front up.
        <FlashCardDeck key={chapterId ?? 'all'} cards={cards} describeCard={describeCard} />
      )}
    </>
  )
}

/** "5. Exactly Once · Idempotency keys · p. 92" */
function describeCard(card: DeckCard): string {
  const chapter = getChapter(card.chapter)
  const section = chapter?.sections.find((s) => s.id === card.section)?.title ?? card.section
  const where = chapter ? chapterLabel(chapter.number, chapter.title) : card.chapter
  return [where, section, card.bookRef].filter(Boolean).join(' · ')
}
