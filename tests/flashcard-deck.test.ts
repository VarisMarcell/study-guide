// Story #99: the rules for moving through a deck and flipping cards, plus CSS
// checks that jsdom can't do (it has no layout engine or media queries).
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import {
  canGoNext,
  canGoPrevious,
  deckReducer,
  initialDeckState,
  progressText,
  type DeckState,
} from '../src/components/flashcards/deck'

const at = (index: number, flipped = false): DeckState => ({ index, flipped })

describe('deckReducer', () => {
  it('starts on the first card, front up', () => {
    expect(initialDeckState).toEqual({ index: 0, flipped: false })
  })

  it('flips back and forth', () => {
    const flipped = deckReducer(at(2), { type: 'flip' })
    expect(flipped).toEqual(at(2, true))
    expect(deckReducer(flipped, { type: 'flip' })).toEqual(at(2, false))
  })

  it('moves to the next card front up', () => {
    expect(deckReducer(at(0, true), { type: 'next', count: 3 })).toEqual(at(1, false))
  })

  it('moves to the previous card front up', () => {
    expect(deckReducer(at(2, true), { type: 'previous' })).toEqual(at(1, false))
  })

  it('stays put, with the same state object, at the last card', () => {
    const last = at(2, true)
    expect(deckReducer(last, { type: 'next', count: 3 })).toBe(last)
  })

  it('stays put, with the same state object, at the first card', () => {
    const first = at(0, true)
    expect(deckReducer(first, { type: 'previous' })).toBe(first)
  })

  it('stays put on next with a one-card or empty deck', () => {
    expect(deckReducer(at(0), { type: 'next', count: 1 })).toEqual(at(0))
    expect(deckReducer(at(0), { type: 'next', count: 0 })).toEqual(at(0))
  })

  it('resets to the first card, front up', () => {
    expect(deckReducer(at(4, true), { type: 'reset' })).toEqual(initialDeckState)
  })
})

describe('canGoPrevious / canGoNext', () => {
  it.each([
    [0, 3, false, true],
    [1, 3, true, true],
    [2, 3, true, false],
    [0, 1, false, false],
  ])('card %i of %i: previous=%s next=%s', (index, count, previous, next) => {
    expect(canGoPrevious(at(index))).toBe(previous)
    expect(canGoNext(at(index), count)).toBe(next)
  })
})

describe('progressText', () => {
  it('counts from 1', () => {
    expect(progressText(0, 20)).toBe('Card 1 of 20')
    expect(progressText(19, 20)).toBe('Card 20 of 20')
  })
})

describe('FlashCardDeck.css', () => {
  const css = readFileSync(
    new URL('../src/components/flashcards/FlashCardDeck.css', import.meta.url),
    'utf8',
  )
  const reducedMotionBlock = /@media \(prefers-reduced-motion: no-preference\) \{[\s\S]*?\n\}/

  function rule(selector: string) {
    const start = css.indexOf(`\n${selector} {`)
    expect(start, `${selector} rule exists`).toBeGreaterThan(-1)
    return css.slice(start, css.indexOf('}', start))
  }

  it('only animates when the user has not asked for reduced motion', () => {
    const block = css.match(reducedMotionBlock)?.[0]
    expect(block).toContain('animation:')
    expect(css.replace(reducedMotionBlock, '')).not.toMatch(/\banimation\s*:/)
  })

  it('styles unavailable (aria-disabled) buttons, which the shared Button does not', () => {
    expect(rule(".fc-controls .btn[aria-disabled='true']")).toContain('cursor: not-allowed')
  })

  it('never removes the focus outline', () => {
    expect(css).not.toMatch(/outline\s*:\s*(none|0)/)
  })

  it('wraps long words inside the card', () => {
    expect(rule('.fc-card')).toContain('overflow-wrap: anywhere')
  })
})
