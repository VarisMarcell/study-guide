import { chapters as allChapters } from './index'
import {
  CHAPTER_IDS,
  type AnimationEntry,
  type Chapter,
  type ChapterId,
  type Explanation,
  type FlashCard,
  type PracticeProblem,
} from './types'

/**
 * The only way features read content (ADR-002). Pages, search, practice and
 * flash cards import from here, never from src/content/chapters/.
 */

/** One searchable item, tagged with what kind of content it is. */
export type ContentEntry =
  | { type: 'explanation'; item: Explanation }
  | { type: 'animation'; item: AnimationEntry }
  | { type: 'problem'; item: PracticeProblem }
  | { type: 'flashcard'; item: FlashCard }

/** True if `value` is a real chapter id, e.g. for a `:chapterId` route param. */
export function isChapterId(value: string | undefined): value is ChapterId {
  return (CHAPTER_IDS as readonly string[]).includes(value ?? '')
}

/** Builds the API over a list of chapters. Tests pass their own chapters. */
export function createContentApi(chapters: readonly Chapter[]) {
  const byId = new Map(chapters.map((c) => [c.id, c]))

  function pick<T>(
    key: 'explanations' | 'animations' | 'problems' | 'flashcards',
    chapterId?: ChapterId,
  ) {
    const source = chapterId ? [byId.get(chapterId)].filter((c) => c !== undefined) : chapters
    return source.flatMap((c) => c[key] as T[])
  }

  return {
    /** Every chapter, in book order. */
    getChapters: (): readonly Chapter[] => chapters,

    /** One chapter, or undefined if the id is unknown. */
    getChapter: (id: string | undefined): Chapter | undefined =>
      isChapterId(id) ? byId.get(id) : undefined,

    getExplanations: (chapterId?: ChapterId) => pick<Explanation>('explanations', chapterId),
    getAnimations: (chapterId?: ChapterId) => pick<AnimationEntry>('animations', chapterId),
    getProblems: (chapterId?: ChapterId) => pick<PracticeProblem>('problems', chapterId),
    getFlashcards: (chapterId?: ChapterId) => pick<FlashCard>('flashcards', chapterId),

    /** Everything, in book order, for search (#7). */
    getAllItems: (): ContentEntry[] =>
      chapters.flatMap((c) => [
        ...c.explanations.map((item) => ({ type: 'explanation' as const, item })),
        ...c.animations.map((item) => ({ type: 'animation' as const, item })),
        ...c.problems.map((item) => ({ type: 'problem' as const, item })),
        ...c.flashcards.map((item) => ({ type: 'flashcard' as const, item })),
      ]),
  }
}

export const {
  getChapters,
  getChapter,
  getExplanations,
  getAnimations,
  getProblems,
  getFlashcards,
  getAllItems,
} = createContentApi(allChapters)
