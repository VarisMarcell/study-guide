import { useId } from 'react'
import { Link } from 'react-router'
import Button from '../Button'
import type { DeckCard } from './FlashCardDeck'
import './PrintableCards.css'

export interface PrintableCardsProps {
  cards: readonly DeckCard[]
  /** e.g. "5. Exactly Once", or undefined for all chapters. */
  label?: string
  /** The tag shown on each card, as in the deck. */
  describeCard: (card: DeckCard) => string
  /** Where "Back to studying" goes, e.g. `/flashcards?chapter=ch05`. */
  backTo: string
}

/**
 * Every card in a chapter with its question and answer together, laid out for
 * paper (story #185). The Print button and the link back are hidden when
 * printing (print.css). Each card is kept on one page.
 */
export default function PrintableCards({
  cards,
  label,
  describeCard,
  backTo,
}: PrintableCardsProps) {
  const headingId = useId()
  const count = `${cards.length} ${cards.length === 1 ? 'card' : 'cards'}`
  return (
    <section className="print-cards" aria-labelledby={headingId}>
      <h2 id={headingId}>
        {label ?? 'All chapters'}: {count}
      </h2>

      <div className="print-cards__actions">
        <Button variant="primary" onClick={() => window.print()}>
          Print
        </Button>
        <Link to={backTo} state={{ moveFocus: true }}>
          Back to studying
        </Link>
      </div>

      <ol className="print-cards__list">
        {cards.map((card) => (
          <li key={card.id} className="print-card">
            <p className="print-card__tag">{describeCard(card)}</p>
            <dl>
              <dt>Question</dt>
              <dd>{card.front}</dd>
              <dt>Answer</dt>
              <dd>{card.back}</dd>
            </dl>
          </li>
        ))}
      </ol>
    </section>
  )
}
