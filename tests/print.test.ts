// Story #185: printouts use the light theme, hide screen-only parts, and
// print animations on their first frame.
import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { printAnimationsFromFirstFrame } from '../src/animations/printFirstFrame'
import { parseThemes } from '../src/styles/contrast'

function read(path: string) {
  return readFileSync(new URL(`../src/${path}`, import.meta.url), 'utf8')
}

const print = read('styles/print.css').replace(/\/\*[\s\S]*?\*\//g, '')

describe('print.css', () => {
  it('is loaded by the app', () => {
    expect(read('main.tsx')).toMatch(/import '\.\/styles\/print\.css'/)
  })

  it('only applies when printing', () => {
    expect(print.trim()).toMatch(/^@media print \{[\s\S]*\}$/)
  })

  it.each([
    '.skip-link',
    '.site-nav',
    '.header-search',
    '.theme-switch',
    '.layout-footer',
    '.animation-frame__controls',
    '.chapter-toc',
    '.chapter-pager',
    '.fc-controls',
    '.print-cards__actions',
    '.no-print',
  ])('hides %s', (selector) => {
    const hidden = /([^{}]+)\{\s*display:\s*none !important;\s*\}/.exec(print)?.[1] ?? ''
    expect(hidden.split(',').map((s) => s.trim())).toContain(selector)
  })

  it('keeps headings with what follows and boxes in one piece', () => {
    expect(print).toMatch(/h1,\s*h2,\s*h3,\s*legend\s*\{\s*break-after:\s*avoid;/)
    expect(print).toMatch(/\.animation-frame,[\s\S]*?break-inside:\s*avoid;/)
  })

  it('lets wide tables and code show in full', () => {
    expect(print).toMatch(/\.scroll-area\s*\{\s*overflow:\s*visible;/)
    expect(print).toMatch(/pre,\s*code\s*\{\s*white-space:\s*pre-wrap;/)
  })

  it('uses no hard-coded colors', () => {
    expect(print).not.toMatch(/#[0-9a-f]{3,8}\b|\b(rgba?|hsla?)\(/i)
  })
})

describe('tokens.css when printing', () => {
  const tokens = read('styles/tokens.css')

  it('applies the dark theme on screens only, so paper gets the light theme', () => {
    expect(tokens).toMatch(/@media screen and \(prefers-color-scheme: dark\)/)
    expect(tokens).not.toMatch(/@media \(prefers-color-scheme: dark\)/)
  })

  it('keeps a dark theme chosen with the theme switch (#184) to screens too', () => {
    const css = tokens.replace(/\/\*[\s\S]*?\*\//g, '')
    expect(css).toMatch(/@media screen \{\s*:root\[data-theme='dark'\]/)
  })

  it('still lets the contrast test read the dark theme', () => {
    const { light, dark, darkOverrides } = parseThemes(tokens)
    expect(Object.keys(darkOverrides).length).toBeGreaterThan(0)
    expect(dark['--color-bg']).not.toBe(light['--color-bg'])
  })
})

describe('printAnimationsFromFirstFrame', () => {
  /** A fake window with one animation stage holding two animations. */
  function setup() {
    const animations = [{ currentTime: 1200 }, { currentTime: 300 }] as unknown as Animation[]
    const stage = { getAnimations: vi.fn(() => animations) }
    const target = new EventTarget()
    const win = Object.assign(target, {
      document: { querySelectorAll: vi.fn(() => [stage]) },
    }) as unknown as Window
    return { win, animations, stage }
  }

  it('rewinds every animation to its first frame before printing and restores it after', () => {
    const { win, animations, stage } = setup()
    printAnimationsFromFirstFrame(win)

    win.dispatchEvent(new Event('beforeprint'))
    expect(stage.getAnimations).toHaveBeenCalledWith({ subtree: true })
    expect(animations.map((a) => a.currentTime)).toEqual([0, 0])

    win.dispatchEvent(new Event('afterprint'))
    expect(animations.map((a) => a.currentTime)).toEqual([1200, 300])
  })

  it('skips stages without getAnimations, and can be removed', () => {
    const { win, animations } = setup()
    ;(win.document.querySelectorAll as ReturnType<typeof vi.fn>).mockReturnValue([{}])
    const remove = printAnimationsFromFirstFrame(win)
    expect(() => win.dispatchEvent(new Event('beforeprint'))).not.toThrow()

    remove()
    ;(win.document.querySelectorAll as ReturnType<typeof vi.fn>).mockReturnValue([
      { getAnimations: () => animations },
    ])
    win.dispatchEvent(new Event('beforeprint'))
    expect(animations.map((a) => a.currentTime)).toEqual([1200, 300])
  })
})
