import { describe, expect, it } from 'vitest'
import { createContentApi } from '../src/content/api'
import { CHAPTER_IDS, type Chapter, type ChapterId } from '../src/content/types'
import { buildSearchDocuments } from '../src/search/buildIndex'

/** A small fixture chapter with one of each content type. */
function chapter(id: ChapterId, number: number): Chapter {
  return {
    id,
    number,
    title: `Title ${id}`,
    sections: [{ id: 'retries', title: 'Retries' }],
    explanations: [
      {
        id: `${id}-ex-01`,
        chapter: id,
        section: 'retries',
        title: `Why retries duplicate (${id})`,
        body: 'A retry can repeat a write.',
      },
    ],
    animations: [
      {
        id: `${id}-an-01`,
        chapter: id,
        section: 'retries',
        title: 'Retry animation',
        description: 'Shows a retry.',
        load: () => Promise.resolve({ default: () => null }),
      },
    ],
    problems: [
      {
        id: `${id}-pp-01`,
        chapter: id,
        section: 'retries',
        kind: 'multiple-choice',
        prompt: 'What makes a retry safe?',
        choices: [
          { text: 'An idempotency key', correct: true, feedback: 'The server can spot repeats.' },
          { text: 'A longer timeout', correct: false, feedback: 'It still may run twice.' },
        ],
      },
    ],
    flashcards: [
      {
        id: `${id}-fc-01`,
        chapter: id,
        section: 'retries',
        front: 'Idempotent',
        back: 'Safe to run more than once.',
      },
    ],
  }
}

const api = createContentApi([chapter('ch05', 5), chapter('ch06', 6)])
const docs = buildSearchDocuments(api.getAllItems())
const byId = new Map(docs.map((d) => [d.id, d]))

describe('buildSearchDocuments', () => {
  it('includes every explanation, problem and flash card, but not animations', () => {
    expect(docs.map((d) => [d.id, d.type])).toEqual([
      ['ch05-ex-01', 'explanation'],
      ['ch05-pp-01', 'problem'],
      ['ch05-fc-01', 'flashcard'],
      ['ch06-ex-01', 'explanation'],
      ['ch06-pp-01', 'problem'],
      ['ch06-fc-01', 'flashcard'],
    ])
  })

  it('tags each document with its chapter and section', () => {
    for (const doc of docs) {
      expect(doc.chapterId).toBe(doc.id.slice(0, 4))
      expect(doc.section).toBe('retries')
    }
  })

  it('reuses the content item ids', () => {
    const itemIds = api
      .getAllItems()
      .filter((e) => e.type !== 'animation')
      .map((e) => e.item.id)
    expect(docs.map((d) => d.id)).toEqual(itemIds)
  })

  it('makes explanations searchable by title and body, linked to their section', () => {
    expect(byId.get('ch05-ex-01')).toEqual({
      id: 'ch05-ex-01',
      type: 'explanation',
      chapterId: 'ch05',
      section: 'retries',
      title: 'Why retries duplicate (ch05)',
      text: 'A retry can repeat a write.',
      href: '/chapter/ch05#ch05-retries',
    })
  })

  it('includes a problem’s question, every choice and every feedback', () => {
    const doc = byId.get('ch06-pp-01')!
    expect(doc.title).toBe('What makes a retry safe?')
    for (const part of [
      'An idempotency key',
      'The server can spot repeats.',
      'A longer timeout',
      'It still may run twice.',
    ]) {
      expect(doc.text).toContain(part)
    }
    // The exact problem, not problem 1 of the chapter (#212).
    expect(doc.href).toBe('/practice?chapter=ch06&problem=ch06-pp-01')
  })

  it('includes both sides of a flash card', () => {
    const doc = byId.get('ch05-fc-01')!
    expect(doc.title).toBe('Idempotent')
    expect(doc.text).toBe('Safe to run more than once.')
    expect(doc.href).toBe('/flashcards?chapter=ch05&card=ch05-fc-01')
  })

  it('returns nothing for empty chapters', () => {
    const empty: Chapter = {
      ...chapter('ch01', 1),
      explanations: [],
      animations: [],
      problems: [],
      flashcards: [],
    }
    expect(buildSearchDocuments(createContentApi([empty]).getAllItems())).toEqual([])
  })

  it('works on the real content, even where chapters are still stubs', () => {
    const real = buildSearchDocuments()
    for (const doc of real) {
      expect(CHAPTER_IDS).toContain(doc.chapterId)
      expect(doc.id.startsWith(doc.chapterId)).toBe(true)
    }
    expect(new Set(real.map((d) => d.id)).size).toBe(real.length)
  })
})
