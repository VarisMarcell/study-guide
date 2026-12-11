// Story #26: the shared Button renders correctly and its CSS keeps tap targets
// big enough on a phone (WCAG 2.2 SC 2.5.8: 24×24 px minimum, 44 for main actions).
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import Button from '../src/components/Button'

// Build the path from this file's location. Under jsdom, Vite rewrites
// `new URL('…', import.meta.url)` to an http:// URL, which readFileSync rejects.
const testsDir = dirname(fileURLToPath(import.meta.url))
const css = readFileSync(join(testsDir, '../src/components/Button.css'), 'utf8').replace(
  /\/\*[\s\S]*?\*\//g,
  '',
)

/** Returns the declarations of the first rule whose selector is exactly `selector`. */
function rule(selector: string): Record<string, string> {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const m = new RegExp(`(?:^|\\})\\s*${escaped}\\s*\\{([^}]*)\\}`).exec(css)
  if (!m) throw new Error(`No rule for ${selector} in Button.css`)
  const decls: Record<string, string> = {}
  for (const d of m[1].matchAll(/([\w-]+)\s*:\s*([^;]+);/g)) decls[d[1]] = d[2].trim()
  return decls
}

function px(value: string | undefined): number {
  const m = /^(\d+(?:\.\d+)?)px$/.exec(value ?? '')
  if (!m) throw new Error(`Expected a px value, got ${value}`)
  return Number(m[1])
}

describe('Button markup', () => {
  it('is a real <button> that does not submit forms by default', () => {
    const html = renderToStaticMarkup(<Button>Next</Button>)
    expect(html).toBe('<button type="button" class="btn btn--secondary">Next</button>')
  })

  it('lets callers opt in to submit', () => {
    expect(renderToStaticMarkup(<Button type="submit">Check answer</Button>)).toContain(
      'type="submit"',
    )
  })

  it('applies the variant and size classes', () => {
    const html = renderToStaticMarkup(
      <Button variant="primary" size="compact">
        Ch 5
      </Button>,
    )
    expect(html).toContain('class="btn btn--primary btn--compact"')
  })

  it('keeps extra classes and passes through other props', () => {
    const html = renderToStaticMarkup(
      <Button className="flip" aria-label="Flip card" aria-pressed={false} disabled>
        ↻
      </Button>,
    )
    expect(html).toContain('class="btn btn--secondary flip"')
    expect(html).toContain('aria-label="Flip card"')
    expect(html).toContain('aria-pressed="false"')
    expect(html).toContain('disabled=""')
  })
})

describe('Button.css tap targets', () => {
  it('makes default buttons at least 44×44 px', () => {
    const btn = rule('.btn')
    expect(px(btn['min-height'])).toBeGreaterThanOrEqual(44)
    expect(px(btn['min-width'])).toBeGreaterThanOrEqual(44)
  })

  it('keeps compact buttons at least 24×24 px', () => {
    const compact = rule('.btn--compact')
    expect(px(compact['min-height'])).toBeGreaterThanOrEqual(24)
    expect(px(compact['min-width'])).toBeGreaterThanOrEqual(24)
  })

  it('removes the double-tap zoom delay', () => {
    expect(rule('.btn')['touch-action']).toBe('manipulation')
  })

  it('uses only color tokens, never hard-coded colors', () => {
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(|hsla?\(/i)
  })
})
