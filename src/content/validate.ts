import type { Chapter, ChapterId, ContentItem } from './types'

/**
 * Content rules the types can't express (ADR-002 §7, story #44). Used by
 * tests/content-check.test.ts, which runs in CI. Not imported by the app.
 */

/** Per-chapter targets from Lab5.pdf. */
export const TARGETS = { animations: 2, problems: 15, flashcards: 20 } as const

const TYPE_CODES = {
  explanations: 'ex',
  animations: 'an',
  problems: 'pp',
  flashcards: 'fc',
} as const

type ContentKey = keyof typeof TYPE_CODES

const CONTENT_KEYS = Object.keys(TYPE_CODES) as ContentKey[]

/** Returns one message per broken rule. An empty list means the content is valid. */
export function validateContent(chapters: readonly Chapter[]): string[] {
  const errors: string[] = []
  const seenIds = new Map<string, string>()

  for (const chapter of chapters) {
    const sectionIds = new Set(chapter.sections.map((s) => s.id))

    for (const key of CONTENT_KEYS) {
      const where = `${chapter.id}/${key}.ts`
      const items: readonly ContentItem[] = chapter[key]

      for (const item of items) {
        const label = `${where}: ${item.id || '(missing id)'}`

        const expectedId = new RegExp(`^${chapter.id}-${TYPE_CODES[key]}-\\d{2,}$`)
        if (!expectedId.test(item.id)) {
          errors.push(`${label}: id should look like ${chapter.id}-${TYPE_CODES[key]}-01`)
        }

        const firstSeen = seenIds.get(item.id)
        if (firstSeen) errors.push(`${label}: duplicate id (also in ${firstSeen})`)
        else seenIds.set(item.id, where)

        if (item.chapter !== chapter.id) {
          errors.push(`${label}: chapter is '${item.chapter}' but the file is in ${chapter.id}/`)
        }

        if (!sectionIds.has(item.section)) {
          errors.push(
            `${label}: section '${item.section}' is not in ${chapter.id}/meta.ts ` +
              `(sections: ${[...sectionIds].join(', ')})`,
          )
        }
      }
    }

    for (const e of chapter.explanations) {
      if (!e.title.trim() || !e.body.trim()) {
        errors.push(`${chapter.id}/explanations.ts: ${e.id}: title and body can't be empty`)
      }
    }

    for (const a of chapter.animations) {
      if (!a.title.trim() || !a.description.trim()) {
        errors.push(
          `${chapter.id}/animations.ts: ${a.id}: needs a title and a text description (#27)`,
        )
      }
    }

    for (const f of chapter.flashcards) {
      if (!f.front.trim() || !f.back.trim()) {
        errors.push(`${chapter.id}/flashcards.ts: ${f.id}: front and back can't be empty`)
      }
    }

    for (const p of chapter.problems) {
      const label = `${chapter.id}/problems.ts: ${p.id}`
      if (!p.prompt.trim()) errors.push(`${label}: prompt can't be empty`)
      if (p.choices.length < 2 || p.choices.length > 5) {
        errors.push(`${label}: needs 2–5 choices, has ${p.choices.length}`)
      }
      const correct = p.choices.filter((c) => c.correct).length
      if (correct !== 1) errors.push(`${label}: needs exactly one correct choice, has ${correct}`)
      p.choices.forEach((c, i) => {
        if (!c.text.trim()) errors.push(`${label}: choice ${i + 1} has no text`)
        if (!c.feedback.trim()) errors.push(`${label}: choice ${i + 1} has no feedback`)
      })
      const texts = p.choices.map((c) => c.text.trim().toLowerCase())
      if (new Set(texts).size !== texts.length)
        errors.push(`${label}: two choices have the same text`)
    }
  }

  return errors
}

export interface CoverageRow {
  chapter: ChapterId
  explanations: number
  animations: string
  problems: string
  flashcards: string
}

/** Per-chapter counts against the targets, e.g. `12/15`. */
export function coverage(chapters: readonly Chapter[]): CoverageRow[] {
  return chapters.map((c) => ({
    chapter: c.id,
    explanations: c.explanations.length,
    animations: `${c.animations.length}/${TARGETS.animations}`,
    problems: `${c.problems.length}/${TARGETS.problems}`,
    flashcards: `${c.flashcards.length}/${TARGETS.flashcards}`,
  }))
}

/** Human-readable gaps, e.g. "ch05: 12/15 problems". Warnings, not failures. */
export function coverageGaps(chapters: readonly Chapter[]): string[] {
  const gaps: string[] = []
  for (const c of chapters) {
    if (c.explanations.length === 0) gaps.push(`${c.id}: no explanations yet`)
    for (const key of ['animations', 'problems', 'flashcards'] as const) {
      if (c[key].length < TARGETS[key]) {
        gaps.push(`${c.id}: ${c[key].length}/${TARGETS[key]} ${key}`)
      }
    }
  }
  return gaps
}
