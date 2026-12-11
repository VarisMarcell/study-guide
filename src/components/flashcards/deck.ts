/**
 * Deck state for flash-card study mode (story #99): which card is showing and
 * whether it is flipped. Pure functions only, so the rules are easy to test.
 */

export interface DeckState {
  /** Index of the card on screen, starting at 0. */
  index: number
  /** True when the answer (back) is showing. */
  flipped: boolean
}

export type DeckAction =
  { type: 'flip' } | { type: 'next'; count: number } | { type: 'previous' } | { type: 'reset' }

export const initialDeckState: DeckState = { index: 0, flipped: false }

export function canGoPrevious(state: DeckState): boolean {
  return state.index > 0
}

export function canGoNext(state: DeckState, count: number): boolean {
  return state.index < count - 1
}

/**
 * Moving to another card always shows its front. At either end of the deck,
 * next and previous return the same state object, so React skips the re-render.
 */
export function deckReducer(state: DeckState, action: DeckAction): DeckState {
  switch (action.type) {
    case 'flip':
      return { ...state, flipped: !state.flipped }
    case 'next':
      return canGoNext(state, action.count) ? { index: state.index + 1, flipped: false } : state
    case 'previous':
      return canGoPrevious(state) ? { index: state.index - 1, flipped: false } : state
    case 'reset':
      return initialDeckState
  }
}

/** "Card 3 of 20" */
export function progressText(index: number, count: number): string {
  return `Card ${index + 1} of ${count}`
}
