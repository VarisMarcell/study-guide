import { getChapters } from '../content/api'
import type { Chapter, ChapterId } from '../content/types'

/** What the student came for: a chapter to read, problems to practice, or cards to study. */
export type SuggestionKind = 'chapter' | 'practice' | 'flashcards'

const HAS_CONTENT: Record<SuggestionKind, (chapter: Chapter) => boolean> = {
  chapter: (c) => c.explanations.length > 0,
  practice: (c) => c.problems.length > 0,
  flashcards: (c) => c.flashcards.length > 0,
}

/** Where to study that kind of content in one chapter. */
export const SUGGESTION_PATH: Record<SuggestionKind, (id: ChapterId) => string> = {
  chapter: (id) => `/chapter/${id}`,
  practice: (id) => `/practice?chapter=${id}`,
  flashcards: (id) => `/flashcards?chapter=${id}`,
}

/** How to name that kind of content in a sentence. */
export const SUGGESTION_NOUN: Record<SuggestionKind, string> = {
  chapter: 'explanations',
  practice: 'practice problems',
  flashcards: 'flash cards',
}

/**
 * The first chapter, in book order, that has content of this kind, skipping
 * `exclude` (the chapter the student is already on). Undefined if none does.
 * Used by EmptyState (story #186).
 */
export function suggestChapter(
  kind: SuggestionKind,
  exclude?: ChapterId,
  chapters: readonly Chapter[] = getChapters(),
): Chapter | undefined {
  return chapters.find((c) => c.id !== exclude && HAS_CONTENT[kind](c))
}
