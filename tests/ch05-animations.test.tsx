import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import DuplicateReruns from '../src/animations/ch05/DuplicateReruns'
import RecordFirst from '../src/animations/ch05/RecordFirst'
import { duplicateReruns, recordFirst } from '../src/animations/ch05/text'
import { animations } from '../src/content/chapters/ch05/animations'

// Story #87. Same approach as tests/animation.test.tsx: stub matchMedia and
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
  { name: 'DuplicateReruns', Component: DuplicateReruns, text: duplicateReruns },
  { name: 'RecordFirst', Component: RecordFirst, text: recordFirst },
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

describe('Chapter 5 animations match the book', () => {
  it('shows one rerun expected and two reruns after the change (Figure 5.1)', () => {
    stubReducedMotion(false)
    const html = renderToString(<DuplicateReruns />)
    for (const s of ['one rerun', 'a second copy', 'second rerun', '33,135', '38 projects']) {
      expect(html).toContain(s)
    }
  })

  it('records the ID twice when checking first, and refuses the copy when recording first (Figure 5.3)', () => {
    stubReducedMotion(false)
    const html = renderToString(<RecordFirst />)
    expect(html.match(/>ID 5f3c</g)).toHaveLength(3)
    expect(html).toContain('the same ID twice')
    expect(html).toContain('one row per ID')
    expect(html).toContain('refused')
  })
})

describe('ch05 animation entries', () => {
  it('registers two animations, one per section, with the shared text', () => {
    expect(animations.map((a) => a.id)).toEqual(['ch05-an-01', 'ch05-an-02'])
    expect(animations.map((a) => a.section)).toEqual(['the-incident', 'races'])
    expect(animations[0].description).toBe(duplicateReruns.description)
    expect(animations[1].description).toBe(recordFirst.description)
  })

  it('lazily loads the right components', async () => {
    expect((await animations[0].load()).default).toBe(DuplicateReruns)
    expect((await animations[1].load()).default).toBe(RecordFirst)
  })
})
