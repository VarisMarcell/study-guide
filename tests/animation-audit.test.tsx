// Story #30 (animation half): every animation can be paused and played from the
// keyboard, starts paused for reduced motion, says which animation each button
// controls, is driven by CSS only (so Pause stops it), and never flashes more than
// three times a second. New chapters' animations are checked automatically.
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { getAnimations, getChapters } from '../src/content/api'
import { routes } from '../src/routes'

// Built from this file's location; see the note in tests/reflow.test.tsx.
const animationsDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'animations')

function filesUnder(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.isDirectory() ? filesUnder(join(dir, d.name)) : [join(dir, d.name)],
  )
}

function stubReducedMotion(matches: boolean) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
}

afterEach(() => {
  vi.unstubAllGlobals()
})

const entries = getAnimations()

describe.each(entries.map((e) => [e.id, e] as const))('%s controls', (_id, entry) => {
  it('starts paused with reduced motion, and plays and pauses from the keyboard', async () => {
    stubReducedMotion(true)
    const user = userEvent.setup()
    const { default: Animation } = await entry.load()
    const { container } = render(<Animation />)
    const stage = container.querySelector('[data-playing]')

    // The button's name says what it does and which animation it controls.
    const play = screen.getByRole('button', { name: `Play animation: ${entry.title}` })
    expect(stage).toHaveAttribute('data-playing', 'false')

    await user.tab()
    expect(play).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(stage).toHaveAttribute('data-playing', 'true')
    expect(play).toHaveAccessibleName(`Pause animation: ${entry.title}`)
    await user.keyboard(' ')
    expect(stage).toHaveAttribute('data-playing', 'false')
    expect(play).toHaveFocus()
  })

  it('plays on its own when motion is allowed', async () => {
    stubReducedMotion(false)
    const { default: Animation } = await entry.load()
    const { container } = render(<Animation />)
    expect(container.querySelector('[data-playing]')).toHaveAttribute('data-playing', 'true')
  })
})

describe('chapter pages', () => {
  const withAnimations = getChapters().filter((c) => c.animations.length > 1)

  it.each(withAnimations.map((c) => [c.id] as const))(
    '%s: every animation button has a different name',
    async (id) => {
      stubReducedMotion(true)
      render(
        <RouterProvider
          router={createMemoryRouter(routes, { initialEntries: [`/chapter/${id}`] })}
        />,
      )
      // Animations load lazily, so wait until every one has its button.
      const chapter = withAnimations.find((c) => c.id === id)!
      const buttons = await screen.findAllByRole('button', { name: /^(Play|Pause) animation/ })
      expect(buttons).toHaveLength(chapter.animations.length)
      const names = buttons.map((b) => b.textContent)
      expect(new Set(names).size).toBe(names.length)
    },
  )
})

describe('animation source', () => {
  const files = filesUnder(animationsDir)
  const components = files.filter(
    (f) => /\/[A-Z]\w*\.tsx$/.test(f) && !f.endsWith('AnimationFrame.tsx'),
  )

  // Pause works by setting animation-play-state on the stage, which only stops CSS
  // animations. A JS timer would keep running, and reduced motion comes from
  // AnimationFrame, so components must not check it themselves.
  it.each(components.map((f) => [f.slice(animationsDir.length + 1), f] as const))(
    '%s is driven by CSS only',
    (_name, file) => {
      const source = readFileSync(file, 'utf8')
      expect(source).not.toMatch(/\b(setTimeout|setInterval|requestAnimationFrame|matchMedia)\b/)
      expect(source).not.toMatch(/<animate|<set\b/)
      expect(source).toMatch(/<AnimationFrame\b/)
    },
  )

  // WCAG 2.3.1: nothing flashes more than three times in one second. A flash is a
  // pair of big opposite changes, so count big opacity swings (0.5 or more) in
  // every one-second window of each keyframe animation: at most six.
  const css = files
    .filter((f) => f.endsWith('.css'))
    .map((f) => readFileSync(f, 'utf8'))
    .join('\n')
  const swings = keyframeOpacitySwings(css)

  it('finds keyframe animations to check', () => {
    expect(swings.length).toBeGreaterThan(0)
  })

  it.each(swings.map((s) => [s.name, s] as const))(
    '%s never flashes more than 3 times a second',
    (_name, { worstPerSecond }) => {
      expect(worstPerSecond).toBeLessThanOrEqual(6)
    },
  )
})

/** The body of each `@keyframes name { ... }`, found by matching braces. */
function keyframeBlocks(css: string): { name: string; body: string }[] {
  const blocks = []
  for (const match of css.matchAll(/@keyframes\s+([\w-]+)\s*\{/g)) {
    let depth = 1
    let i = match.index + match[0].length
    const start = i
    while (depth > 0 && i < css.length) {
      if (css[i] === '{') depth++
      if (css[i] === '}') depth--
      i++
    }
    blocks.push({ name: match[1], body: css.slice(start, i - 1) })
  }
  return blocks
}

/** Shortest duration, in seconds, any rule gives each animation name. */
function durations(css: string): Map<string, number> {
  const result = new Map<string, number>()
  for (const [, value] of css.matchAll(/animation:\s*([^;]+);/g)) {
    for (const part of value.split(',')) {
      const name = part.trim().split(/\s+/)[0]
      const time = part.match(/(\d*\.?\d+)(ms|s)\b/)
      if (!time) continue
      const seconds = Number(time[1]) / (time[2] === 'ms' ? 1000 : 1)
      result.set(name, Math.min(result.get(name) ?? Infinity, seconds))
    }
  }
  return result
}

function keyframeOpacitySwings(css: string) {
  const cycle = durations(css)
  return keyframeBlocks(css).flatMap(({ name, body }) => {
    const seconds = cycle.get(name)
    if (!seconds) return []
    // [time in seconds, opacity] for every stop that sets opacity.
    const stops: [number, number][] = []
    for (const [, selectors, decls] of body.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
      const opacity = decls.match(/opacity:\s*([\d.]+)/)
      if (!opacity) continue
      for (const sel of selectors.split(',')) {
        const s = sel.trim()
        const pct = s === 'from' ? 0 : s === 'to' ? 100 : parseFloat(s)
        stops.push([(pct / 100) * seconds, Number(opacity[1])])
      }
    }
    stops.sort((a, b) => a[0] - b[0])
    // Two cycles, because the animations loop and a flash can span the wrap.
    const timeline = [...stops, ...stops.map(([t, o]) => [t + seconds, o] as [number, number])]
    const times: number[] = []
    let anchor = timeline[0]?.[1]
    for (const [t, o] of timeline) {
      if (Math.abs(o - anchor) >= 0.5) {
        times.push(t)
        anchor = o
      }
    }
    const worstPerSecond = Math.max(
      0,
      ...times.map((t0) => times.filter((t) => t >= t0 && t < t0 + 1).length),
    )
    return [{ name, worstPerSecond }]
  })
}
