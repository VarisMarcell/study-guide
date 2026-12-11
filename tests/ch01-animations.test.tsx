import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import CacheLoop from '../src/animations/ch01/CacheLoop'
import { cacheLoop, tokenMeter } from '../src/animations/ch01/text'
import TokenMeter from '../src/animations/ch01/TokenMeter'
import { animations } from '../src/content/chapters/ch01/animations'

// Story #83. Same approach as tests/animation.test.tsx: stub matchMedia and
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
  { name: 'TokenMeter', Component: TokenMeter, text: tokenMeter },
  { name: 'CacheLoop', Component: CacheLoop, text: cacheLoop },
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

describe('Chapter 1 numbers match the book', () => {
  it('uses the Sonnet 5 rates from Table 1.1', () => {
    stubReducedMotion(false)
    const html = renderToString(<TokenMeter />)
    expect(html).toContain('$2 per million')
    expect(html).toContain('$10 per million')
  })

  it('uses the afternoon costs from Figure 1.5', () => {
    stubReducedMotion(false)
    const html = renderToString(<CacheLoop />)
    expect(html).toContain('$10.50')
    expect(html).toContain('$2.65')
  })
})

describe('ch01 animation entries', () => {
  it('registers two animations, one per section, with the shared text', () => {
    expect(animations.map((a) => a.id)).toEqual(['ch01-an-01', 'ch01-an-02'])
    expect(animations.map((a) => a.section)).toEqual(['token-pricing', 'prompt-caching'])
    expect(animations[0].description).toBe(tokenMeter.description)
    expect(animations[1].description).toBe(cacheLoop.description)
  })

  it('lazily loads the right components', async () => {
    expect((await animations[0].load()).default).toBe(TokenMeter)
    expect((await animations[1].load()).default).toBe(CacheLoop)
  })
})
