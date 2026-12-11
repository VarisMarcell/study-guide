import { describe, expect, it } from 'vitest'
import { chapters } from '../src/content/index'
import { CHAPTER_IDS } from '../src/content/types'

describe('content index', () => {
  it('registers every chapter once, in book order', () => {
    expect(chapters.map((c) => c.id)).toEqual([...CHAPTER_IDS])
  })

  it.each(chapters.map((c, i) => [c.id, c, i] as const))(
    '%s has the right number, a title and its content lists',
    (_id, chapter, index) => {
      expect(chapter.number).toBe(index)
      expect(chapter.title.length).toBeGreaterThan(0)
      expect(Array.isArray(chapter.explanations)).toBe(true)
      expect(Array.isArray(chapter.animations)).toBe(true)
      expect(Array.isArray(chapter.problems)).toBe(true)
      expect(Array.isArray(chapter.flashcards)).toBe(true)
    },
  )

  it.each(chapters.map((c) => [c.id, c] as const))(
    '%s has unique kebab-case section ids',
    (_id, chapter) => {
      const ids = chapter.sections.map((s) => s.id)
      expect(ids.length).toBeGreaterThan(0)
      expect(new Set(ids).size).toBe(ids.length)
      for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/)
    },
  )
})
