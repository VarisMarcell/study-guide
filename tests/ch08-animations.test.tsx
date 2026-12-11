import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import ExpandContract from '../src/animations/ch08/ExpandContract'
import NPlusOne from '../src/animations/ch08/NPlusOne'
import { expandContract, nPlusOne } from '../src/animations/ch08/text'
import { animations } from '../src/content/chapters/ch08/animations'

// Story #90. Same approach as tests/animation.test.tsx: stub matchMedia and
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
  { name: 'ExpandContract', Component: ExpandContract, text: expandContract },
  { name: 'NPlusOne', Component: NPlusOne, text: nPlusOne },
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

describe('Chapter 8 animations match the book', () => {
  it('shows the six steps of renaming grade to final_grade (Figure 8.10)', () => {
    stubReducedMotion(false)
    const html = renderToString(<ExpandContract />)
    for (const s of [
      'STUDENT 4417',
      'EXPAND',
      'CONTRACT',
      'empty column',
      'Backfill',
      'new column',
      'cannot be undone',
    ]) {
      expect(html).toContain(s)
    }
    expect(html.match(/ch08-ec__step--\d/g)).toHaveLength(6)
    // The dropped column is gone from step 6 only.
    expect(html.match(/class="ch08-ec__col"[^>]*>grade</g)).toHaveLength(5)
    expect(html.match(/>can go back a step</g)).toHaveLength(5)
  })

  it('counts 31 trips one query at a time and 2 trips loaded together (Figure 8.16)', () => {
    stubReducedMotion(false)
    const html = renderToString(<NPlusOne />)
    expect(html.match(/ch08-n1__bar--bad/g)).toHaveLength(31)
    expect(html.match(/ch08-n1__bar--good/g)).toHaveLength(2)
    for (const s of ['31 trips', '2 trips', 'WHERE id IN (the 30 ids)', 'each of 30 instructors']) {
      expect(html).toContain(s)
    }
  })
})

describe('ch08 animation entries', () => {
  it('registers two animations, one per section, with the shared text', () => {
    expect(animations.map((a) => a.id)).toEqual(['ch08-an-01', 'ch08-an-02'])
    expect(animations.map((a) => a.section)).toEqual(['expand-contract', 'n-plus-one'])
    expect(animations[0].description).toBe(expandContract.description)
    expect(animations[1].description).toBe(nPlusOne.description)
  })

  it('lazily loads the right components', async () => {
    expect((await animations[0].load()).default).toBe(ExpandContract)
    expect((await animations[1].load()).default).toBe(NPlusOne)
  })
})
