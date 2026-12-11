import { useSearchParams } from 'react-router'
import FlashCardDeck, { type DeckCard } from '../components/flashcards/FlashCardDeck'
import { chapterLabel } from '../components/chapterLabel'
import { usePageTitle } from '../components/usePageTitle'
import { getChapter, getChapters, getFlashcards, isChapterId } from '../content/api'
import './FlashcardsPage.css'

/**
 * Flash-card study mode (story #100): pick a chapter, or all chapters, and study
 * its cards with the deck from #99. The choice lives in the URL
 * (`#/flashcards?chapter=ch05`), so links and refreshes keep it.
 */
export default function FlashcardsPage() {
  const [params, setParams] = useSearchParams()
  const requested = params.get('chapter') ?? undefined
  const chapterId = isChapterId(requested) ? requested : undefined
  const chapter = getChapter(chapterId)
  const label = chapter ? chapterLabel(chapter.number, chapter.title) : undefined
  usePageTitle(label ? `${label} flash cards` : 'Flash cards')

  const cards = getFlashcards(chapterId)

  function chooseChapter(value: string) {
    setParams(value ? { chapter: value } : {}, { replace: true })
  }

  return (
    <>
      <h1>Flash cards</h1>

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
