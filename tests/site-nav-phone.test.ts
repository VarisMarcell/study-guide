// Story #143: on phones the open Menu panel stays on screen, even at 320px
// where the header wraps the nav onto its own line. The panel is anchored to
// the nav's right edge, so the nav must stay on the right, and the panel must
// never be wider than the screen.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const css = readFileSync(new URL('../src/components/SiteNav.css', import.meta.url), 'utf8').replace(
  /\/\*[\s\S]*?\*\//g,
  '',
)

/** The body of the first `selector { ... }` rule found in `source`. */
function ruleBody(source: string, selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`(?:^|[}\\s])${escaped}\\s*\\{([^}]*)\\}`).exec(source)?.[1] ?? ''
}

/** The contents of the first `@media (...)` block whose query matches. */
function mediaBlock(query: RegExp): string {
  const start = css.search(query)
  if (start === -1) return ''
  let depth = 0
  for (let i = css.indexOf('{', start); i < css.length; i++) {
    if (css[i] === '{') depth++
    if (css[i] === '}' && --depth === 0) return css.slice(css.indexOf('{', start) + 1, i)
  }
  return ''
}

describe('phone menu panel', () => {
  const phones = mediaBlock(/@media\s*\(\s*max-width:\s*47\.99rem\s*\)/)
  const panel = ruleBody(css, ".site-nav-list[data-open='true']")

  it('keeps the nav on the right on phones, even when the header wraps', () => {
    expect(ruleBody(phones, '.site-nav')).toMatch(/margin-left:\s*auto/)
  })

  it('anchors the open panel to the right edge of the nav', () => {
    expect(panel).toMatch(/position:\s*absolute/)
    expect(panel).toMatch(/(^|[;\s])right:\s*0/)
    expect(panel).not.toMatch(/(^|[;\s])left:/)
  })

  it('never makes the panel wider than the screen, padding and border included', () => {
    expect(panel).toMatch(/width:\s*min\([^;]*calc\(100vw\s*-\s*\d/)
    expect(panel).toMatch(/box-sizing:\s*border-box/)
  })
})
