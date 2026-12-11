import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import TarballGap from '../src/animations/ch11/TarballGap'
import MovedTag from '../src/animations/ch11/MovedTag'
import { tarballGap, movedTag } from '../src/animations/ch11/text'
import { animations } from '../src/content/chapters/ch11/animations'

// Story #93. Same approach as tests/animation.test.tsx: stub matchMedia and
// server-render.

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
})

describe('Chapter 11 animations match the book', () => {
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
})

describe('ch11 animation entries', () => {
  it('registers two animations, one per section, with the shared text', () => {
    expect(animations.map((a) => a.id)).toEqual(['ch11-an-01', 'ch11-an-02'])
    expect(animations.map((a) => a.section)).toEqual(['the-incident', 'hash-pinning'])
    expect(animations[0].description).toBe(tarballGap.description)
    expect(animations[1].description).toBe(movedTag.description)
  })

  it('lazily loads the right components', async () => {
    expect((await animations[0].load()).default).toBe(TarballGap)
    expect((await animations[1].load()).default).toBe(MovedTag)
  })
})
