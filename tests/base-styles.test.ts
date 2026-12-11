// Story #130: base styles are loaded and take every color from tokens.css.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

function read(path: string) {
  return readFileSync(new URL(`../src/${path}`, import.meta.url), 'utf8')
}

function stripComments(css: string) {
  return css.replace(/\/\*[\s\S]*?\*\//g, '')
}

// Hex, rgb()/hsl() and the like, and CSS system colors.
const HARD_CODED_COLOR =
  /#[0-9a-f]{3,8}\b|\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(|\b(Canvas|CanvasText|LinkText|ButtonFace|ButtonText)\b/i

describe('base.css', () => {
  const base = stripComments(read('styles/base.css'))

  it('is loaded by the app', () => {
    expect(read('main.tsx')).toMatch(/import '\.\/styles\/base\.css'/)
  })

  it('loads the color tokens', () => {
    expect(base).toMatch(/@import '\.\/tokens\.css';/)
  })

  it('colors the page from the tokens', () => {
    const body = /\bbody\s*\{([^}]*)\}/.exec(base)?.[1] ?? ''
    expect(body).toMatch(/background:\s*var\(--color-bg\)/)
    expect(body).toMatch(/color:\s*var\(--color-text\)/)
  })

  it('leaves focus rings to focus.css', () => {
    expect(base).not.toMatch(/\boutline\s*:/)
  })
})

describe.each(['styles/base.css', 'components/Layout.css'])('%s', (path) => {
  it('uses no hard-coded colors', () => {
    expect(stripComments(read(path))).not.toMatch(HARD_CODED_COLOR)
  })
})
