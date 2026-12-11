import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import RetentionPileUp from '../src/animations/ch09/RetentionPileUp'
import ErasureFanOut from '../src/animations/ch09/ErasureFanOut'
import { retentionPileUp, erasureFanOut } from '../src/animations/ch09/text'
import { animations } from '../src/content/chapters/ch09/animations'

// Story #91. Same approach as tests/animation.test.tsx: stub matchMedia and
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
  { name: 'RetentionPileUp', Component: RetentionPileUp, text: retentionPileUp },
  { name: 'ErasureFanOut', Component: ErasureFanOut, text: erasureFanOut },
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

describe('Chapter 9 animations match the book', () => {
  it('piles up 24,000 former members in 30,000 rows by Year 10 (Figure 9.3)', () => {
    stubReducedMotion(false)
    const html = renderToString(<RetentionPileUp />)
    expect(html).toContain('Year 10: 24,000 of 30,000 rows')
    expect(html).toContain('about 6,000')
    // ten bars, with former members from Year 3 on
    expect(html.match(/class="ch09-ret__current"/g)).toHaveLength(11) // ten bars + the legend
    expect(html.match(/class="ch09-ret__former"/g)).toHaveLength(9) // eight bars + the legend
  })

  it('half-erases with one job, then fans out with a row per system (Figures 9.6 and 9.13)', () => {
    stubReducedMotion(false)
    const html = renderToString(<ErasureFanOut />)
    for (const s of [
      'crashed',
      'never reached',
      'ERASURE REQUEST 77',
      'search_index',
      'payment_co',
      'request 77 closes',
    ]) {
      expect(html).toContain(s)
    }
  })
})

describe('ch09 animation entries', () => {
  it('registers two animations, one per section, with the shared text', () => {
    expect(animations.map((a) => a.id)).toEqual(['ch09-an-01', 'ch09-an-02'])
    expect(animations.map((a) => a.section)).toEqual(['retention-blast-radius', 'erasure-fan-out'])
    expect(animations[0].description).toBe(retentionPileUp.description)
    expect(animations[1].description).toBe(erasureFanOut.description)
  })

  it('lazily loads the right components', async () => {
    expect((await animations[0].load()).default).toBe(RetentionPileUp)
    expect((await animations[1].load()).default).toBe(ErasureFanOut)
  })
})
