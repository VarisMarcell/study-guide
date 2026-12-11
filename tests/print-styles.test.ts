// Story #185: the print stylesheet. Runs in Node so it can read the CSS file.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

describe('print.css', () => {
  const read = (path: string) => readFileSync(new URL(`../src/${path}`, import.meta.url), 'utf8')
  const css = read('styles/print.css').replace(/\/\*[\s\S]*?\*\//g, '')

  it('is loaded by the app, after the screen styles', () => {
    const main = read('main.tsx')
    expect(main).toMatch(/import '\.\/styles\/print\.css'/)
    expect(main.indexOf('print.css')).toBeGreaterThan(main.indexOf('reflow.css'))
  })

  it('only applies to print', () => {
    expect(css.trim()).toMatch(/^@media print \{[\s\S]*\}$/)
  })

  it('hides the screen-only controls', () => {
    for (const selector of [
      '.skip-link',
      '.layout-header',
      '.layout-footer',
      '.animation-frame__controls',
      'button',
    ]) {
      expect(css).toContain(selector)
    }
    expect(css).toMatch(/display:\s*none\s*!important/)
  })

  it('prints black text on white in every theme', () => {
    expect(css).toMatch(/--color-text:\s*black\s*!important/)
    expect(css).toMatch(/--color-bg:\s*white\s*!important/)
  })

  it('uses no hard-coded color values', () => {
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|\b(rgba?|hsla?)\(/i)
  })

  it('keeps headings with what follows and stops animations', () => {
    expect(css).toMatch(/break-after:\s*avoid/)
    expect(css).toMatch(/animation-duration:\s*0s\s*!important/)
  })
})
