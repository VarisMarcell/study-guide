import { render } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import HashCheck from '../src/animations/ch11/HashCheck'
import ShortLivedCredential from '../src/animations/ch11/ShortLivedCredential'
import { hashCheck, shortLivedCredential } from '../src/animations/ch11/text'
import { animations } from '../src/content/chapters/ch11/animations'
import { meta } from '../src/content/chapters/ch11/meta'
import { expectNoA11yViolations } from './a11y'

// Story #93. Same approach as tests/ch05-animations.test.tsx: stub matchMedia and
// server-render. tests/animation-audit.test.tsx also checks these two automatically
// (keyboard play/pause, reduced motion, CSS only, no flashing).

function stubReducedMotion(matches: boolean) {
  vi.stubGlobal('window', {
    matchMedia: () => ({ matches, addEventListener: vi.fn(), removeEventListener: vi.fn() }),
  })
}

afterEach(() => {
  vi.unstubAllGlobals()
})

const escape = (s: string) => renderToString(<>{s}</>)

describe.each([
  { name: 'HashCheck', Component: HashCheck, text: hashCheck },
  { name: 'ShortLivedCredential', Component: ShortLivedCredential, text: shortLivedCredential },
])('$name', ({ Component, text }) => {
  it('uses the shared AnimationFrame with its title and text alternative', () => {
    stubReducedMotion(false)
    const html = renderToString(<Component />)
    expect(html).toContain('class="animation-frame"')
    expect(html).toContain('<svg')
    expect(html).toContain(escape(text.title))
    expect(html).toContain(escape(text.description))
  })

  it('starts paused when the user prefers reduced motion', () => {
    stubReducedMotion(true)
    const html = renderToString(<Component />)
    expect(html).toContain('data-playing="false"')
    expect(html).toContain('Play animation')
  })

  it('plays when motion is allowed', () => {
    stubReducedMotion(false)
    expect(renderToString(<Component />)).toContain('data-playing="true"')
  })

  it('has no accessibility problems', async () => {
    const { container } = render(<Component />)
    await expectNoA11yViolations(container)
  })
})

describe('Chapter 11 animations match the book', () => {
  it('installs the matching download and refuses the changed one (pp. 268, 276)', () => {
    stubReducedMotion(false)
    const html = renderToString(<HashCheck />)
    for (const s of [
      'PACKAGE-LOCK.JSON',
      'pg 8.11.3 · integrity sha512-…',
      'same bytes',
      '1 byte changed',
      '✓ hash matches',
      '✓ installed',
      '✗ hash differs',
      '✗ refused',
    ]) {
      expect(html).toContain(escape(s))
    }
    // The book's caveat: the hash can't vouch for the first download.
    expect(html).toContain(escape('so it can’t tell whether that first one was safe.'))
  })

  it('shows a stored token that lasts until revoked and a credential that expires (Figure 11.17)', () => {
    stubReducedMotion(false)
    const html = renderToString(<ShortLivedCredential />)
    for (const s of [
      'NPM_TOKEN',
      'in repository secrets',
      'works until someone revokes it',
      'release.yml',
      'identity token',
      'npm checks',
      'short-lived',
      'expired',
      'works for one publish, lasts only minutes',
      'Nothing is stored in the repository',
    ]) {
      expect(html).toContain(escape(s))
    }
  })

  it('marks results with a word and a symbol, not color alone', () => {
    stubReducedMotion(false)
    const hash = renderToString(<HashCheck />)
    expect(hash).toMatch(/✓ installed/)
    expect(hash).toMatch(/✗ refused/)
    expect(renderToString(<ShortLivedCredential />)).toMatch(/expired/)
  })
})

describe('ch11 animation entries', () => {
  it('registers two animations in sections that exist, with the shared text', () => {
    expect(animations.map((a) => a.id)).toEqual(['ch11-an-01', 'ch11-an-02'])
    expect(animations.map((a) => a.section)).toEqual(['hash-pinning', 'short-lived-credentials'])
    const sectionIds = meta.sections.map((s) => s.id)
    for (const a of animations) expect(sectionIds).toContain(a.section)
    expect(animations[0].description).toBe(hashCheck.description)
    expect(animations[1].description).toBe(shortLivedCredential.description)
  })

  it('lazily loads the right components', async () => {
    expect((await animations[0].load()).default).toBe(HashCheck)
    expect((await animations[1].load()).default).toBe(ShortLivedCredential)
  })
})
