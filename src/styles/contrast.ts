// WCAG 2.2 contrast helpers and the list of color pairings the app uses.
// tests/contrast.test.ts checks every pairing below in both themes.

export type Theme = Record<string, string>

export interface Pairing {
  fg: string
  bg: string
  /** "text" needs 4.5:1; "ui" (borders, icons, focus rings) needs 3:1. */
  kind: 'text' | 'ui'
}

export const MIN_RATIO = { text: 4.5, ui: 3 } as const

// Add a row here whenever a component puts one token on top of another.
export const PAIRINGS: Pairing[] = [
  // Body text
  { fg: '--color-text', bg: '--color-bg', kind: 'text' },
  { fg: '--color-text', bg: '--color-surface', kind: 'text' },
  { fg: '--color-text-muted', bg: '--color-bg', kind: 'text' },
  { fg: '--color-text-muted', bg: '--color-surface', kind: 'text' },

  // Links
  { fg: '--color-accent', bg: '--color-bg', kind: 'text' },
  { fg: '--color-accent', bg: '--color-surface', kind: 'text' },
  { fg: '--color-accent-hover', bg: '--color-bg', kind: 'text' },
  { fg: '--color-accent-hover', bg: '--color-surface', kind: 'text' },

  // Primary buttons
  { fg: '--color-on-accent', bg: '--color-accent', kind: 'text' },
  { fg: '--color-on-accent', bg: '--color-accent-hover', kind: 'text' },

  // Control borders
  { fg: '--color-border', bg: '--color-bg', kind: 'ui' },
  { fg: '--color-border', bg: '--color-surface', kind: 'ui' },

  // Focus ring (drawn with an offset, so it sits on the page or card)
  { fg: '--color-focus', bg: '--color-bg', kind: 'ui' },
  { fg: '--color-focus', bg: '--color-surface', kind: 'ui' },

  // Answer feedback
  { fg: '--color-correct', bg: '--color-bg', kind: 'text' },
  { fg: '--color-correct', bg: '--color-surface', kind: 'text' },
  { fg: '--color-correct', bg: '--color-correct-bg', kind: 'text' },
  { fg: '--color-text', bg: '--color-correct-bg', kind: 'text' },
  { fg: '--color-incorrect', bg: '--color-bg', kind: 'text' },
  { fg: '--color-incorrect', bg: '--color-surface', kind: 'text' },
  { fg: '--color-incorrect', bg: '--color-incorrect-bg', kind: 'text' },
  { fg: '--color-text', bg: '--color-incorrect-bg', kind: 'text' },
]

/** Parses "#rgb" or "#rrggbb" into [r, g, b] in 0–255. */
export function parseHex(hex: string): [number, number, number] {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) throw new Error(`Not a hex color: ${hex}`)
  let h = m[1]
  if (h.length === 3) h = [...h].map((c) => c + c).join('')
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number]
}

/** Relative luminance as defined by WCAG 2.2. */
export function luminance(hex: string): number {
  const [r, g, b] = parseHex(hex).map((v) => {
    const c = v / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** Contrast ratio between two colors, from 1 to 21. */
export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

function readVars(block: string): Theme {
  const vars: Theme = {}
  for (const m of block.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) vars[m[1]] = m[2].trim()
  return vars
}

/**
 * Reads the light and dark themes out of tokens.css. The dark theme is the
 * light one with the `prefers-color-scheme: dark` overrides applied.
 * `forcedDark` is the `[data-theme='dark']` block the theme switch uses (#184),
 * which must repeat those overrides exactly.
 */
export function parseThemes(css: string): {
  light: Theme
  dark: Theme
  darkOverrides: Theme
  forcedDark: Theme
} {
  const noComments = css.replace(/\/\*[\s\S]*?\*\//g, '')
  // `@media (prefers-color-scheme: dark)` or `@media screen and (… dark)` (#185).
  const darkStart = noComments.search(/@media[^{]*\(\s*prefers-color-scheme:\s*dark\s*\)/)
  const forcedStart = noComments.search(/:root\[data-theme=['"]dark['"]\]\s*\{/)
  const ends = [darkStart, forcedStart].filter((i) => i !== -1)
  const lightPart = ends.length ? noComments.slice(0, Math.min(...ends)) : noComments
  const blockAt = (start: number) => {
    if (start === -1) return ''
    // From the opening brace to the brace that closes it.
    let i = noComments.indexOf('{', start) + 1
    const from = i
    for (let depth = 1; depth > 0 && i < noComments.length; i++) {
      if (noComments[i] === '{') depth++
      if (noComments[i] === '}') depth--
    }
    return noComments.slice(from, i - 1)
  }
  const light = readVars(lightPart)
  const darkOverrides = readVars(blockAt(darkStart))
  const forcedDark = readVars(blockAt(forcedStart))
  return { light, dark: { ...light, ...darkOverrides }, darkOverrides, forcedDark }
}
