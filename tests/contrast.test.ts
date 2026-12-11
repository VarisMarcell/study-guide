// Story #23: every color pairing meets WCAG 2.2 AA contrast in both themes.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { MIN_RATIO, PAIRINGS, contrastRatio, parseThemes } from '../src/styles/contrast'

const css = readFileSync(new URL('../src/styles/tokens.css', import.meta.url), 'utf8')
const { light, dark, darkOverrides, forcedDark } = parseThemes(css)
const colorTokens = Object.keys(light).filter((k) => k.startsWith('--color-'))

describe('contrastRatio', () => {
  it('matches known WCAG values', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5)
    expect(contrastRatio('#ffffff', '#ffffff')).toBeCloseTo(1, 5)
    expect(contrastRatio('#767676', '#ffffff')).toBeCloseTo(4.54, 2)
    expect(contrastRatio('#fff', '#000')).toBe(contrastRatio('#000000', '#ffffff'))
  })
})

describe('tokens.css', () => {
  it('defines color tokens', () => {
    expect(colorTokens.length).toBeGreaterThan(0)
  })

  it('overrides every color token in the dark theme', () => {
    const missing = colorTokens.filter((k) => !(k in darkOverrides))
    expect(missing).toEqual([])
  })

  // Story #184: choosing Dark in the theme switch must look exactly like a dark device.
  it('gives the chosen dark theme the same values as the device dark theme', () => {
    expect(Object.keys(forcedDark).length).toBeGreaterThan(0)
    expect(forcedDark).toEqual(darkOverrides)
  })

  it('only pairs tokens that exist', () => {
    const unknown = PAIRINGS.flatMap((p) => [p.fg, p.bg]).filter((k) => !(k in light))
    expect(unknown).toEqual([])
  })

  for (const [name, theme] of [
    ['light', light],
    ['dark', dark],
  ] as const) {
    describe(`${name} theme`, () => {
      it.each(PAIRINGS)('$fg on $bg meets $kind contrast', ({ fg, bg, kind }) => {
        const ratio = contrastRatio(theme[fg], theme[bg])
        expect(
          ratio,
          `${fg} (${theme[fg]}) on ${bg} (${theme[bg]}) is ${ratio.toFixed(2)}:1, needs ${MIN_RATIO[kind]}:1`,
        ).toBeGreaterThanOrEqual(MIN_RATIO[kind])
      })
    })
  }
})
