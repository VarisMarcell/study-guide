import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Compaction from '../src/animations/ch02/Compaction'
import Subagents from '../src/animations/ch02/Subagents'
import { compaction, subagents } from '../src/animations/ch02/text'
import { animations } from '../src/content/chapters/ch02/animations'

// Story #84. Same approach as tests/animation.test.tsx: stub matchMedia and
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
  { name: 'Compaction', Component: Compaction, text: compaction },
  { name: 'Subagents', Component: Subagents, text: subagents },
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

describe('Chapter 2 animations match the book', () => {
  it('cuts the window back twice and keeps the transcript on disk (Figure 2.2)', () => {
    stubReducedMotion(false)
    const html = renderToString(<Compaction />)
    expect(html.match(/>compaction</g)).toHaveLength(2)
    expect(html).toContain('full transcript (on disk)')
  })

  it('delegates the three tasks from Figure 2.8', () => {
    stubReducedMotion(false)
    const html = renderToString(<Subagents />)
    for (const task of ['running tests', 'fetching docs', 'processing logs']) {
      expect(html).toContain(task)
    }
  })
})

describe('ch02 animation entries', () => {
  it('registers two animations, one per section, with the shared text', () => {
    expect(animations.map((a) => a.id)).toEqual(['ch02-an-01', 'ch02-an-02'])
    expect(animations.map((a) => a.section)).toEqual(['compaction', 'subagents'])
    expect(animations[0].description).toBe(compaction.description)
    expect(animations[1].description).toBe(subagents.description)
  })

  it('lazily loads the right components', async () => {
    expect((await animations[0].load()).default).toBe(Compaction)
    expect((await animations[1].load()).default).toBe(Subagents)
  })
})
