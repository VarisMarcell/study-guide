import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import ArtifactChain from '../src/animations/ch03/ArtifactChain'
import LethalTrifecta from '../src/animations/ch03/LethalTrifecta'
import { artifactChain, lethalTrifecta } from '../src/animations/ch03/text'
import { animations } from '../src/content/chapters/ch03/animations'

// Story #85. Same approach as tests/animation.test.tsx: stub matchMedia and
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
  { name: 'ArtifactChain', Component: ArtifactChain, text: artifactChain },
  { name: 'LethalTrifecta', Component: LethalTrifecta, text: lethalTrifecta },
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

describe('Chapter 3 animations match the book', () => {
  it('walks the chain in order and puts the code after approval (Figures 3.1, 3.2)', () => {
    stubReducedMotion(false)
    const html = renderToString(<ArtifactChain />)
    const order = [
      'Epic',
      'Story',
      'Criteria',
      'Design record',
      'Plan',
      'you approve the plan',
      'Code',
    ]
    const positions = order.map((s) => html.indexOf(`>${s}<`))
    expect(positions.every((p) => p >= 0)).toBe(true)
    expect([...positions].sort((a, b) => a - b)).toEqual(positions)
  })

  it('shows the three capabilities from Figure 3.6', () => {
    stubReducedMotion(false)
    const html = renderToString(<LethalTrifecta />)
    for (const cap of ['private data', 'untrusted content', 'external communication']) {
      expect(html).toContain(cap)
    }
  })
})

describe('ch03 animation entries', () => {
  it('registers two animations, one per section, with the shared text', () => {
    expect(animations.map((a) => a.id)).toEqual(['ch03-an-01', 'ch03-an-02'])
    expect(animations.map((a) => a.section)).toEqual(['artifact-chain', 'lethal-trifecta'])
    expect(animations[0].description).toBe(artifactChain.description)
    expect(animations[1].description).toBe(lethalTrifecta.description)
  })

  it('lazily loads the right components', async () => {
    expect((await animations[0].load()).default).toBe(ArtifactChain)
    expect((await animations[1].load()).default).toBe(LethalTrifecta)
  })
})
