// Story #183: spacing, radius and font-size tokens, and the shared CSS using them.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { parseThemes } from '../src/styles/contrast'

function read(path: string) {
  return readFileSync(new URL(`../src/${path}`, import.meta.url), 'utf8')
}

const { light: tokens } = parseThemes(read('styles/tokens.css'))

/** CSS files that must take spacing, radius and font size from the tokens. */
const TOKENIZED = [
  'styles/base.css',
  'components/Layout.css',
  'components/SiteNav.css',
  'components/Button.css',
  'components/ChapterView.css',
  'components/flashcards/FlashCardDeck.css',
  'components/practice/ProblemCard.css',
  'animations/AnimationFrame.css',
  'pages/HomePage.css',
  'pages/PracticePage.css',
  'pages/FlashcardsPage.css',
  'progress/ResetProgress.css',
  'components/HeaderSearch.css',
  'pages/SearchPage.css',
  'theme/ThemeSwitch.css',
]

/** The card rules that share one look. */
const CARDS: [file: string, selector: string][] = [
  ['pages/HomePage.css', '.home-chapter'],
  ['components/practice/ProblemCard.css', '.problem-card'],
  ['components/flashcards/FlashCardDeck.css', '.fc-card'],
  ['animations/AnimationFrame.css', '.animation-frame'],
  ['components/ChapterView.css', '.animation-placeholder'],
  ['progress/ResetProgress.css', '.reset-progress__confirm'],
]

function stripComments(css: string) {
  return css.replace(/\/\*[\s\S]*?\*\//g, '')
}

function rule(css: string, selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`(?:^|\\n)${escaped}\\s*\\{([^}]*)\\}`).exec(stripComments(css))?.[1] ?? ''
}

describe('size tokens', () => {
  it.each([
    ...Array.from({ length: 8 }, (_, i) => `--space-${i + 1}`),
    '--radius-sm',
    '--radius-md',
    '--radius-pill',
    '--font-size-xs',
    '--font-size-sm',
    '--font-size-base',
    '--font-size-lg',
    '--font-size-xl',
    '--font-size-2xl',
    '--card-padding',
    '--card-radius',
  ])('%s is defined', (name) => {
    expect(tokens[name]).toBeTruthy()
  })

  it('spacing grows with each step', () => {
    const rems = Array.from({ length: 8 }, (_, i) => parseFloat(tokens[`--space-${i + 1}`]))
    expect(rems.every((v, i) => i === 0 || v > rems[i - 1])).toBe(true)
  })

  it('every font size is in rem, so text zoom works', () => {
    const sizes = Object.entries(tokens).filter(([k]) => k.startsWith('--font-size-'))
    for (const [, value] of sizes) expect(value).toMatch(/^\d*\.?\d+rem$/)
  })
})

describe.each(TOKENIZED)('%s', (path) => {
  const css = stripComments(read(path))

  it('takes margin, padding and gap from the spacing tokens', () => {
    const literal = [...css.matchAll(/\b(margin|padding|gap)[\w-]*\s*:\s*([^;]+);/g)].filter(
      ([, , value]) => /(?<![\w.-])(0\.25|0\.5|0\.75|1|1\.25|1\.5|2|2\.5)rem\b/.test(value),
    )
    expect(literal.map(([decl]) => decl)).toEqual([])
  })

  it('takes border-radius from the radius tokens', () => {
    const literal = [...css.matchAll(/border-radius\s*:\s*([^;]+);/g)].filter(
      // 0 and tiny corners (1–2px, e.g. on a search highlight) don't need a token.
      ([, value]) =>
        !/^var\(--(radius|card-radius)/.test(value.trim()) && !/^(0|[12]px)$/.test(value.trim()),
    )
    expect(literal.map(([decl]) => decl)).toEqual([])
  })
})

describe.each(CARDS)('%s %s', (path, selector) => {
  it('uses the shared card look', () => {
    const body = rule(read(path), selector)
    expect(body).toMatch(/padding:\s*var\(--card-padding\)/)
    expect(body).toMatch(/border-radius:\s*var\(--card-radius\)/)
    expect(body).toMatch(/border:\s*1px solid var\(--color-border/)
    expect(body).toMatch(/background:\s*var\(--color-surface/)
  })
})
