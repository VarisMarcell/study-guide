import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import PermissionRules from '../src/animations/ch04/PermissionRules'
import MutationTesting from '../src/animations/ch04/MutationTesting'
import { permissionRules, mutationTesting } from '../src/animations/ch04/text'
import { animations } from '../src/content/chapters/ch04/animations'

// Story #86. Same approach as tests/animation.test.tsx: stub matchMedia and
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
  { name: 'PermissionRules', Component: PermissionRules, text: permissionRules },
  { name: 'MutationTesting', Component: MutationTesting, text: mutationTesting },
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

describe('Chapter 4 animations match the book', () => {
  it('sorts the six actions into allow, ask and deny (Figure 4.2)', () => {
    stubReducedMotion(false)
    const html = renderToString(<PermissionRules />)
    for (const s of [
      'ALLOW',
      'ASK',
      'DENY',
      'edit the rate quote',
      'add a dependency',
      'deploy to production',
      'Deny is checked first, then ask, then allow',
    ]) {
      expect(html).toContain(s)
    }
  })

  it('kills three of four mutants and lets >= survive (Figure 4.6)', () => {
    stubReducedMotion(false)
    const html = renderToString(<MutationTesting />)
    expect(html.match(/>killed</g)).toHaveLength(3)
    expect(html.match(/>survived</g)).toHaveLength(1)
    expect(html).toContain('3 of 4 mutants killed')
    expect(html).toContain('&gt;=')
  })
})

describe('ch04 animation entries', () => {
  it('registers two animations, one per section, with the shared text', () => {
    expect(animations.map((a) => a.id)).toEqual(['ch04-an-01', 'ch04-an-02'])
    expect(animations.map((a) => a.section)).toEqual([
      'permission-rules',
      'mutation-property-testing',
    ])
    expect(animations[0].description).toBe(permissionRules.description)
    expect(animations[1].description).toBe(mutationTesting.description)
  })

  it('lazily loads the right components', async () => {
    expect((await animations[0].load()).default).toBe(PermissionRules)
    expect((await animations[1].load()).default).toBe(MutationTesting)
  })
})
