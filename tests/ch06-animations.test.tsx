import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import QuorumPlacement from '../src/animations/ch06/QuorumPlacement'
import ReplicaLag from '../src/animations/ch06/ReplicaLag'
import { quorumPlacement, replicaLag } from '../src/animations/ch06/text'
import { animations } from '../src/content/chapters/ch06/animations'

// Story #88. Same approach as tests/animation.test.tsx: stub matchMedia and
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
  { name: 'QuorumPlacement', Component: QuorumPlacement, text: quorumPlacement },
  { name: 'ReplicaLag', Component: ReplicaLag, text: replicaLag },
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

describe('Chapter 6 animations match the book', () => {
  it('loses the quorum in one building and keeps it across three zones (Figures 6.4–6.5)', () => {
    stubReducedMotion(false)
    const html = renderToString(<QuorumPlacement />)
    for (const s of [
      'one building',
      '2 of 5 left',
      'no quorum',
      'zone a fails',
      '3 of 5 left',
      'quorum holds',
    ]) {
      expect(html).toContain(s)
    }
    expect(html.match(/ch06-quo__fail-box/g)).toHaveLength(5)
  })

  it('shows the stale replica and reads by log position (Figures 6.11 and 6.13)', () => {
    stubReducedMotion(false)
    const html = renderToString(<ReplicaLag />)
    for (const s of [
      'CPTR-495',
      'not yet removed',
      'change 5,120',
      'has applied 5,122',
      'has applied 5,117',
    ]) {
      expect(html).toContain(s)
    }
  })
})

describe('ch06 animation entries', () => {
  it('registers two animations, one per section, with the shared text', () => {
    expect(animations.map((a) => a.id)).toEqual(['ch06-an-01', 'ch06-an-02'])
    expect(animations.map((a) => a.section)).toEqual(['quorums', 'replication-lag'])
    expect(animations[0].description).toBe(quorumPlacement.description)
    expect(animations[1].description).toBe(replicaLag.description)
  })

  it('lazily loads the right components', async () => {
    expect((await animations[0].load()).default).toBe(QuorumPlacement)
    expect((await animations[1].load()).default).toBe(ReplicaLag)
  })
})
