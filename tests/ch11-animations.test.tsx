import { render } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import HashCheck from '../src/animations/ch11/HashCheck'
import MovedTag from '../src/animations/ch11/MovedTag'
import ShortLivedCredential from '../src/animations/ch11/ShortLivedCredential'
import TarballGap from '../src/animations/ch11/TarballGap'
import { hashCheck, movedTag, shortLivedCredential, tarballGap } from '../src/animations/ch11/text'
import { animations } from '../src/content/chapters/ch11/animations'
import { meta } from '../src/content/chapters/ch11/meta'
import { expectNoA11yViolations } from './a11y'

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
  { name: 'TarballGap', Component: TarballGap, text: tarballGap },
  { name: 'MovedTag', Component: MovedTag, text: movedTag },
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

  it('shows the build script only in the tarball, and the chain into sshd (Figures 11.1 and 11.3)', () => {
    stubReducedMotion(false)
    const html = renderToString(<TarballGap />)
    const svg = html.slice(html.indexOf('<svg'), html.indexOf('</svg>'))
    expect(svg.match(/m4\/build-to-host\.m4/g)).toHaveLength(2)
    expect(svg.match(/good-large_compressed\.lzma/g)).toHaveLength(2)
    for (const s of [
      'RELEASE TARBALL 5.6.0',
      'not in the repository',
      'altered lines unpack the test files',
      'via libsystemd',
    ]) {
      expect(html).toContain(s)
    }
  })

  it('moves the tag to 0e58ed8 while the commit hash stays put (Figure 11.11)', () => {
    stubReducedMotion(false)
    const html = renderToString(<MovedTag />)
    for (const s of [
      'changed-files@v44.5.1',
      '0e58ed8, malicious',
      'changed-files@&lt;commit hash&gt;',
      'changed nothing here',
    ]) {
      expect(html).toContain(s)
    }
    expect(html.match(/>good commit</g)).toHaveLength(2)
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
  it('registers all four animations in sections that exist, with the shared text', () => {
    expect(animations.map((a) => a.id)).toEqual([
      'ch11-an-01',
      'ch11-an-02',
      'ch11-an-03',
      'ch11-an-04',
    ])
    expect(animations.map((a) => a.section)).toEqual([
      'hash-pinning',
      'short-lived-credentials',
      'the-incident',
      'hash-pinning',
    ])
    const sectionIds = meta.sections.map((s) => s.id)
    for (const a of animations) expect(sectionIds).toContain(a.section)
    expect(animations[0].description).toBe(hashCheck.description)
    expect(animations[1].description).toBe(shortLivedCredential.description)
    expect(animations[2].description).toBe(tarballGap.description)
    expect(animations[3].description).toBe(movedTag.description)
  })

  it('lazily loads the right components', async () => {
    expect((await animations[0].load()).default).toBe(HashCheck)
    expect((await animations[1].load()).default).toBe(ShortLivedCredential)
    expect((await animations[2].load()).default).toBe(TarballGap)
    expect((await animations[3].load()).default).toBe(MovedTag)
  })
})
