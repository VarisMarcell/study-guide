import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import BadFeatureFile from '../src/animations/ch07/BadFeatureFile'
import StranglerFig from '../src/animations/ch07/StranglerFig'
import { badFeatureFile, stranglerFig } from '../src/animations/ch07/text'
import { animations } from '../src/content/chapters/ch07/animations'

// Story #89. Same approach as tests/animation.test.tsx: stub matchMedia and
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
  { name: 'BadFeatureFile', Component: BadFeatureFile, text: badFeatureFile },
  { name: 'StranglerFig', Component: StranglerFig, text: stranglerFig },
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

describe('Chapter 7 animations match the book', () => {
  it('shows the panic, the score of 0, and refusing the file (Figures 7.3, 7.7, 7.16)', () => {
    stubReducedMotion(false)
    const html = renderToString(<BadFeatureFile />)
    for (const s of [
      'more than 200 features',
      'unwrap',
      'panics',
      '11:28 UTC',
      'scores 0',
      'last good file',
    ]) {
      expect(html).toContain(s)
    }
  })

  it('moves three features through the facade and leaves grades behind (Figure 7.14)', () => {
    stubReducedMotion(false)
    const html = renderToString(<StranglerFig />)
    for (const s of ['facade', 'new system', 'old system']) expect(html).toContain(s)
    expect(html.match(/ch07-fig__route--new/g)).toHaveLength(3)
    expect(html.match(/>grades</g)).toHaveLength(2)
  })
})

describe('ch07 animation entries', () => {
  it('registers two animations, one per section, with the shared text', () => {
    expect(animations.map((a) => a.id)).toEqual(['ch07-an-01', 'ch07-an-02'])
    expect(animations.map((a) => a.section)).toEqual(['tolerant-readers', 'strangler-fig'])
    expect(animations[0].description).toBe(badFeatureFile.description)
    expect(animations[1].description).toBe(stranglerFig.description)
  })

  it('lazily loads the right components', async () => {
    expect((await animations[0].load()).default).toBe(BadFeatureFile)
    expect((await animations[1].load()).default).toBe(StranglerFig)
  })
})
