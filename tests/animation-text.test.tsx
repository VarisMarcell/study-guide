// Story #27: every animation has a text alternative that a screen reader user
// actually gets, and every animation component is registered so it shows up
// (with that text) on its chapter page. New chapters are covered automatically.
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { getAnimations } from '../src/content/api'
import { expectNoA11yViolations } from './a11y'

// Built from this file's location; see the note in tests/reflow.test.tsx.
const srcDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'src')

const entries = getAnimations()
const words = (text: string) => text.trim().split(/\s+/).length

describe('animation text alternatives', () => {
  it('has at least one animation to check', () => {
    expect(entries.length).toBeGreaterThan(0)
  })

  describe.each(entries.map((e) => [e.id, e] as const))('%s', (_id, entry) => {
    it('has a description long enough to stand in for the animation', () => {
      // The description has to carry the whole idea for someone who can't see
      // it, so a caption-length line isn't enough.
      expect(words(entry.description)).toBeGreaterThanOrEqual(40)
      expect(entry.description.trim()).toMatch(/[.!?]$/)
      expect(entry.description).not.toBe(entry.title)
    })

    it('gives screen readers the registered title and description', async () => {
      const { default: Animation } = await entry.load()
      const { container } = render(<Animation />)

      const figure = screen.getByRole('figure', { name: entry.title })
      expect(figure).toHaveAccessibleDescription(entry.description)

      // The drawing is hidden, because the description says it in words.
      for (const svg of container.querySelectorAll('svg')) {
        expect(svg.closest('[aria-hidden="true"]'), 'svg outside an aria-hidden stage').not.toBe(
          null,
        )
      }
      for (const img of container.querySelectorAll('img')) {
        expect(img, 'every <img> needs alt text (alt="" if decorative)').toHaveAttribute('alt')
      }

      expect(
        within(figure).getByRole('button', { name: /^(Play|Pause) animation/ }),
      ).toBeInTheDocument()
      await expectNoA11yViolations(container)
    })
  })
})

describe('animation registry', () => {
  // Every animation component lives in src/animations/<chapter>/ and must be
  // listed in that chapter's content file, or it never appears on the site.
  const componentPaths = readdirSync(join(srcDir, 'animations'), { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name !== 'example')
    .flatMap((d) =>
      readdirSync(join(srcDir, 'animations', d.name))
        .filter((f) => /^[A-Z]\w*\.tsx$/.test(f))
        .map((f) => `animations/${d.name}/${f.replace(/\.tsx$/, '')}`),
    )

  const contentFiles = readdirSync(join(srcDir, 'content', 'chapters'))
    .map((c) => join(srcDir, 'content', 'chapters', c, 'animations.ts'))
    .map((f) => readFileSync(f, 'utf8'))
    .join('\n')

  it.each(componentPaths)('%s is listed in a chapter animations.ts', (path) => {
    expect(contentFiles).toContain(`/${path}'`)
  })
})
