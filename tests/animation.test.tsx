import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import AnimationFrame from '../src/animations/AnimationFrame'
import RequestResponse from '../src/animations/example/RequestResponse'
import {
  getPrefersReducedMotion,
  REDUCED_MOTION_QUERY,
  subscribeToReducedMotion,
} from '../src/animations/usePrefersReducedMotion'

// Tests run without a DOM until #16 adds jsdom + Testing Library, so these stub
// window.matchMedia and server-render. Clicking Play/Pause gets a Testing Library
// test once #16 lands.

type Listener = () => void

function stubReducedMotion(matches: boolean) {
  const listeners = new Set<Listener>()
  const query = {
    matches,
    media: REDUCED_MOTION_QUERY,
    addEventListener: vi.fn((_type: string, listener: Listener) => listeners.add(listener)),
    removeEventListener: vi.fn((_type: string, listener: Listener) => listeners.delete(listener)),
  }
  const matchMedia = vi.fn(() => query)
  vi.stubGlobal('window', { matchMedia })
  return { query, matchMedia, listeners }
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('getPrefersReducedMotion', () => {
  it('is true when the OS asks for reduced motion', () => {
    const { matchMedia } = stubReducedMotion(true)
    expect(getPrefersReducedMotion()).toBe(true)
    expect(matchMedia).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)')
  })

  it('is false when the OS does not', () => {
    stubReducedMotion(false)
    expect(getPrefersReducedMotion()).toBe(false)
  })

  it('is false when matchMedia is not available', () => {
    expect(getPrefersReducedMotion()).toBe(false)
    vi.stubGlobal('window', {})
    expect(getPrefersReducedMotion()).toBe(false)
  })
})

describe('subscribeToReducedMotion', () => {
  it('listens for changes and stops when unsubscribed', () => {
    const { query, listeners } = stubReducedMotion(false)
    const onChange = vi.fn()

    const unsubscribe = subscribeToReducedMotion(onChange)
    expect(query.addEventListener).toHaveBeenCalledWith('change', onChange)
    listeners.forEach((listener) => listener())
    expect(onChange).toHaveBeenCalledTimes(1)

    unsubscribe()
    expect(query.removeEventListener).toHaveBeenCalledWith('change', onChange)
    expect(listeners.size).toBe(0)
  })

  it('does nothing when matchMedia is not available', () => {
    expect(() => subscribeToReducedMotion(vi.fn())()).not.toThrow()
  })
})

function renderFrame() {
  return renderToString(
    <AnimationFrame title="Example" description="A dot moves from left to right.">
      <svg />
    </AnimationFrame>,
  )
}

describe('AnimationFrame', () => {
  it('plays and offers Pause when motion is allowed', () => {
    stubReducedMotion(false)
    const html = renderFrame()
    expect(html).toContain('data-playing="true"')
    expect(html).toContain('Pause animation')
  })

  it('starts paused and offers Play when the user prefers reduced motion', () => {
    stubReducedMotion(true)
    const html = renderFrame()
    expect(html).toContain('data-playing="false"')
    expect(html).toContain('Play animation')
    expect(html).not.toContain('Pause animation')
  })

  it('uses a real button for the control', () => {
    stubReducedMotion(false)
    // The animation's title follows as hidden text, so each button's name is unique (#30).
    expect(renderFrame()).toMatch(/<button type="button"[^>]*>Pause animation<span[^>]*>/)
  })

  it('hides the visuals from screen readers and shows the text alternative', () => {
    stubReducedMotion(false)
    const html = renderFrame()
    expect(html).toMatch(/class="animation-frame__stage"[^>]*aria-hidden="true"/)
    expect(html).toContain('<figcaption')
    expect(html).toContain('A dot moves from left to right.')
  })

  it('labels and describes the figure with its title and description', () => {
    stubReducedMotion(false)
    const html = renderFrame()
    const labelledBy = html.match(/aria-labelledby="([^"]+)"/)?.[1]
    const describedBy = html.match(/aria-describedby="([^"]+)"/)?.[1]
    expect(html).toContain(`<strong id="${labelledBy}">Example</strong>`)
    expect(html).toContain(`<p id="${describedBy}">A dot moves from left to right.</p>`)
  })
})

describe('RequestResponse example', () => {
  it('renders inside AnimationFrame with a text alternative', () => {
    stubReducedMotion(false)
    const html = renderToString(<RequestResponse />)
    expect(html).toContain('class="animation-frame"')
    expect(html).toContain('A request and its response')
    expect(html).toMatch(/The browser sends a request to the server/)
    expect(html).toContain('<svg')
  })
})
