import { render } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import MissingObjectCheck from '../src/animations/ch10/MissingObjectCheck'
import RowLevelSecurity from '../src/animations/ch10/RowLevelSecurity'
import { missingObjectCheck, rowLevelSecurity } from '../src/animations/ch10/text'
import { animations } from '../src/content/chapters/ch10/animations'
import { expectNoA11yViolations } from './a11y'

// Story #92. Same approach as tests/ch05-animations.test.tsx: stub matchMedia and
// server-render.

function stubReducedMotion(matches: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches,
    media: query,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }))
}

afterEach(() => {
  vi.unstubAllGlobals()
})

const escape = (s: string) => renderToString(<>{s}</>)

describe.each([
  { name: 'MissingObjectCheck', Component: MissingObjectCheck, text: missingObjectCheck },
  { name: 'RowLevelSecurity', Component: RowLevelSecurity, text: rowLevelSecurity },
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

  it('has no accessibility violations', async () => {
    stubReducedMotion(true)
    const { container } = render(<Component />)
    await expectNoA11yViolations(container)
  })
})

describe('Chapter 10 animations match the book', () => {
  it('passes the route check, never asks the record check, and leaks row 5002 (Figure 10.5)', () => {
    stubReducedMotion(false)
    const html = renderToString(<MissingObjectCheck />)
    for (const s of [
      'appointments/5001',
      'Signed-in clinic user?',
      'never asked',
      'SELECT * FROM appointments WHERE id = 5002',
      'clinic 31 · patient 914 · 09:30 knee rehab',
      'AND clinic_id = 12',
      '404 Not Found',
    ]) {
      expect(html).toContain(escape(s))
    }
  })

  it('returns only clinic 12’s rows, and an error with no clinic set (Figure 10.17)', () => {
    stubReducedMotion(false)
    const html = renderToString(<RowLevelSecurity />)
    expect(html).toContain('cleaning')
    expect(html).toContain('crown fitting')
    expect(html).not.toContain('knee rehab')
    expect(html).not.toContain('shoulder pain')
    expect(html).toContain('error')
    expect(html).toContain('no rows')
    expect(html).toContain(escape("set_config('app.clinic_id', '12', true)"))
  })
})

describe('ch10 animation entries', () => {
  it('registers two animations, one per section, with the shared text', () => {
    expect(animations.map((a) => a.id)).toEqual(['ch10-an-01', 'ch10-an-02'])
    expect(animations.map((a) => a.section)).toEqual(['object-level-checks', 'row-level-security'])
    expect(animations[0].description).toBe(missingObjectCheck.description)
    expect(animations[1].description).toBe(rowLevelSecurity.description)
  })

  it('lazily loads the right components', async () => {
    expect((await animations[0].load()).default).toBe(MissingObjectCheck)
    expect((await animations[1].load()).default).toBe(RowLevelSecurity)
  })
})
