import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import SlowerIsntSafer from '../src/animations/intro/SlowerIsntSafer'
import { slowerIsntSafer as slower, theGap as gap } from '../src/animations/intro/text'
import TheGap from '../src/animations/intro/TheGap'

// Story #80. Same approach as tests/animation.test.tsx: stub matchMedia and
// server-render until #16 adds jsdom and Testing Library.

function stubReducedMotion(matches: boolean) {
  vi.stubGlobal('window', {
    matchMedia: () => ({ matches, addEventListener: vi.fn(), removeEventListener: vi.fn() }),
  })
}

afterEach(() => {
  vi.unstubAllGlobals()
})

const animations = [
  { name: 'TheGap', Component: TheGap, module: gap },
  { name: 'SlowerIsntSafer', Component: SlowerIsntSafer, module: slower },
]

describe.each(animations)('$name', ({ Component, module }) => {
  it('uses the shared AnimationFrame with its title and text alternative', () => {
    stubReducedMotion(false)
    const html = renderToString(<Component />)
    expect(html).toContain('class="animation-frame"')
    expect(html).toContain('<svg')
    expect(html).toContain('<figcaption')
    // renderToString escapes apostrophes and quotes, so compare escaped text.
    const escape = (s: string) => renderToString(<>{s}</>)
    expect(html).toContain(escape(module.title))
    expect(html).toContain(escape(module.description))
  })

  it('has a description long enough to stand in for the animation', () => {
    expect(module.description.split(' ').length).toBeGreaterThan(40)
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

describe('SlowerIsntSafer', () => {
  it('marks flawed changes by shape as well as color', () => {
    stubReducedMotion(false)
    const html = renderToString(<SlowerIsntSafer />)
    // Flawed changes are rotated into diamonds, not only recolored.
    expect(html).toMatch(/transform="rotate\(45[^"]*"[^>]*intro-slower__change--flawed/)
  })
})
