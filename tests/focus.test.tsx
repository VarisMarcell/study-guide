// Story #24: keyboard focus is always visible and the tab order follows what
// you see. Positive tabindex is already caught by eslint-plugin-jsx-a11y.
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { renderToString } from 'react-dom/server'
import { MemoryRouter, useRoutes } from 'react-router'
import { describe, expect, it } from 'vitest'
import { routes } from '../src/routes'

// Build paths from this file's location. Under jsdom, Vite rewrites
// `new URL('…', import.meta.url)` to an http:// URL, which node:fs rejects.
const srcDir = join(dirname(fileURLToPath(import.meta.url)), '../src')

function read(path: string): string {
  return readFileSync(join(srcDir, path), 'utf8')
}

function stripComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, '')
}

/** Every CSS file under src/, as [path, css without comments]. */
const cssFiles: [string, string][] = readdirSync(srcDir, { recursive: true })
  .map(String)
  .filter((f) => f.endsWith('.css'))
  .map((f) => [f, stripComments(read(f))])

/** Every rule in every CSS file, as { file, selector, body }. */
const rules = cssFiles.flatMap(([file, css]) =>
  [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({
    file,
    selector: m[1].trim(),
    body: m[2],
  })),
)

// Elements we focus from code (tabindex="-1") that can't be reached with Tab.
// Hiding their outline is fine; anything else needs a visible focus style.
const OUTLINE_NONE_ALLOWED = new Set([
  '.layout-main:focus', // <main>, focused by the skip link and on route change
  "[tabindex='-1']:focus", // print.css only: headings focused from code (#185)
])

describe('focus.css', () => {
  const focus = stripComments(read('styles/focus.css'))
  const ring = /:focus-visible\s*\{([^}]*)\}/.exec(focus)?.[1] ?? ''

  it('styles :focus-visible for every element', () => {
    expect(ring).not.toBe('')
  })

  it('draws a solid ring at least 2px wide in the focus token', () => {
    const m = /outline:\s*(\d+)px\s+solid\s+var\(--color-focus\)/.exec(ring)
    expect(m, 'outline should be "<n>px solid var(--color-focus)"').not.toBeNull()
    expect(Number(m![1])).toBeGreaterThanOrEqual(2)
  })

  it('offsets the ring so it sits on the page background', () => {
    const m = /outline-offset:\s*(\d+)px/.exec(ring)
    expect(Number(m?.[1])).toBeGreaterThanOrEqual(1)
  })

  it('is loaded by the app', () => {
    expect(read('main.tsx')).toMatch(/import '\.\/styles\/focus\.css'/)
  })
})

describe('focus is never hidden', () => {
  it('only removes outlines on elements focused from code', () => {
    const offenders = rules
      .filter((r) => /outline(-style)?\s*:\s*(none|0)\b/.test(r.body))
      .filter((r) => !OUTLINE_NONE_ALLOWED.has(r.selector))
      .map((r) => `${r.file}: ${r.selector}`)
    expect(offenders).toEqual([])
  })

  it('keeps focused elements clear of sticky or fixed headers', () => {
    const pinned = rules.filter((r) => /position\s*:\s*(sticky|fixed)\b/.test(r.body))
    if (pinned.length === 0) return
    const padded = rules.some(
      (r) => /\bhtml\b/.test(r.selector) && /scroll-padding-top\s*:/.test(r.body),
    )
    expect(padded, `sticky/fixed in ${pinned.map((r) => r.file).join(', ')}`).toBe(true)
  })
})

describe('tab order follows visual order', () => {
  it('never reorders content with CSS', () => {
    const offenders = rules
      .filter(
        (r) =>
          /(^|[;\s])order\s*:/.test(r.body) ||
          /(row|column|wrap)-reverse/.test(r.body) ||
          /grid-auto-flow\s*:[^;]*dense/.test(r.body),
      )
      .map((r) => `${r.file}: ${r.selector}`)
    expect(offenders).toEqual([])
  })

  function App() {
    return useRoutes(routes)
  }

  function render(path: string): string {
    return renderToString(
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>,
    )
  }

  /** Tab stops in document order, with where each one starts in the HTML. */
  function tabStops(html: string): { tag: string; at: number }[] {
    return [
      ...html.matchAll(/<(a|button|input|select|textarea)\b[^>]*>|<[^>]+tabindex="\d+"[^>]*>/g),
    ]
      .map((m) => ({ tag: m[0], at: m.index }))
      .filter(({ tag }) => !/tabindex="-1"/.test(tag))
  }

  function focusables(path: string): string[] {
    return tabStops(render(path)).map((s) => s.tag)
  }

  const paths = ['/', '/chapter/ch05', '/practice', '/flashcards', '/search', '/no-such-page']

  // Checks regions, not individual links, so the nav can change freely.
  it.each(paths)('%s tabs through skip link, site title, header, main, then footer', (path) => {
    const html = render(path)
    const stops = tabStops(html)
    const region = (at: number) =>
      at < html.indexOf('<header')
        ? 0
        : at < html.indexOf('<main')
          ? 1
          : at < html.indexOf('<footer')
            ? 2
            : 3

    expect(stops[0].tag).toContain('class="skip-link"')
    expect(stops[1].tag).toContain('class="layout-title"')

    const navStart = html.indexOf('<nav')
    const navEnd = html.indexOf('</nav>')
    expect(stops.some((s) => s.at > navStart && s.at < navEnd)).toBe(true)

    const regions = stops.map((s) => region(s.at))
    expect(regions).toEqual([...regions].sort((a, b) => a - b))
    expect(regions.filter((r) => r === 0)).toHaveLength(1)
  })

  it.each(paths)('%s has no positive tabindex', (path) => {
    expect(focusables(path).join('\n')).not.toMatch(/tabindex="[1-9]/)
  })
})
