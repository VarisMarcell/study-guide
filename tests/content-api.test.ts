import { describe, expect, it } from 'vitest'
import { createContentApi, getChapter, getChapters, isChapterId } from '../src/content/api'
import type { Chapter, Explanation, FlashCard, PracticeProblem } from '../src/content/types'

function chapter(id: 'ch01' | 'ch02', number: number): Chapter {
  const flashcard: FlashCard = {
    id: `${id}-fc-01`,
    chapter: id,
    section: 's',
    front: 'F',
    back: 'B',
  }
  const explanation: Explanation = {
    id: `${id}-ex-01`,
    chapter: id,
    section: 's',
    title: 'T',
    body: 'B',
  }
  const problem: PracticeProblem = {
    id: `${id}-pp-01`,
    chapter: id,
    section: 's',
    kind: 'multiple-choice',
    prompt: 'P',
    choices: [
      { text: 'A', correct: true, feedback: 'yes' },
      { text: 'B', correct: false, feedback: 'no' },
    ],
  }
  return {
    id,
    number,
    title: id,
    sections: [{ id: 's', title: 'S' }],
    explanations: [explanation],
    animations: [],
    problems: [problem],
    flashcards: [flashcard],
  }
}

const api = createContentApi([chapter('ch01', 1), chapter('ch02', 2)])

describe('content API', () => {
  it('returns every chapter in order', () => {
    expect(api.getChapters().map((c) => c.id)).toEqual(['ch01', 'ch02'])
  })

  it('finds a chapter by id and returns undefined for unknown ids', () => {
    expect(api.getChapter('ch02')?.title).toBe('ch02')
    expect(api.getChapter('ch99')).toBeUndefined()
    expect(api.getChapter(undefined)).toBeUndefined()
  })

  it('returns all items of a type, or just one chapter’s', () => {
    expect(api.getFlashcards().map((f) => f.id)).toEqual(['ch01-fc-01', 'ch02-fc-01'])
    expect(api.getFlashcards('ch02').map((f) => f.id)).toEqual(['ch02-fc-01'])
    expect(api.getProblems('ch01')).toHaveLength(1)
    expect(api.getExplanations()).toHaveLength(2)
    expect(api.getAnimations()).toEqual([])
    expect(api.getFlashcards('ch05')).toEqual([])
  })

  it('returns every item tagged with its type for search', () => {
    expect(api.getAllItems().map((e) => `${e.type}:${e.item.id}`)).toEqual([
      'explanation:ch01-ex-01',
      'problem:ch01-pp-01',
      'flashcard:ch01-fc-01',
      'explanation:ch02-ex-01',
      'problem:ch02-pp-01',
      'flashcard:ch02-fc-01',
    ])
  })
})

describe('isChapterId', () => {
  it('accepts real chapter ids only', () => {
    expect(isChapterId('intro')).toBe(true)
    expect(isChapterId('ch11')).toBe(true)
    expect(isChapterId('ch12')).toBe(false)
    expect(isChapterId('5')).toBe(false)
    expect(isChapterId(undefined)).toBe(false)
  })
})

describe('default API over the real content', () => {
  it('serves all 12 chapters', () => {
    expect(getChapters()).toHaveLength(12)
    expect(getChapter('ch05')?.title).toBe('Exactly Once')
  })
})
