import { isChapterId } from '../content/api'
import type { Chapter, ChapterId } from '../content/types'
import type { StudyProgress } from './store'

/** What a student has done in one chapter (story #181). */
export interface ChapterProgress {
  problemsAnswered: number
  problemsTotal: number
  cardsKnown: number
  cardsTotal: number
}

/**
 * Counts only items the chapter still has, so progress saved for content that
 * was later removed or renamed doesn't push a count past its total.
 */
export function chapterProgress(chapter: Chapter, progress: StudyProgress): ChapterProgress {
  return {
    problemsAnswered: chapter.problems.filter((p) => progress.problems[p.id]).length,
    problemsTotal: chapter.problems.length,
    cardsKnown: chapter.flashcards.filter((c) => progress.flashcards[c.id]?.status === 'got-it')
      .length,
    cardsTotal: chapter.flashcards.length,
  }
}

export type Activity = 'practice' | 'flashcards'

export interface LastStudied {
  chapter: ChapterId
  activity: Activity
}

/**
 * The chapter and activity the student used most recently: the newest saved
 * answer or card, by its timestamp. `null` for a first-time visitor.
 */
export function lastStudied(progress: StudyProgress): LastStudied | null {
  let latest: (LastStudied & { at: string }) | null = null

  function consider(id: string, at: string, activity: Activity) {
    const chapter = id.split('-')[0]
    // ISO 8601 times in UTC sort correctly as strings.
    if (isChapterId(chapter) && (!latest || at > latest.at)) {
      latest = { chapter, activity, at }
    }
  }

  for (const [id, record] of Object.entries(progress.problems)) {
    consider(id, record.answeredAt, 'practice')
  }
  for (const [id, record] of Object.entries(progress.flashcards)) {
    consider(id, record.updatedAt, 'flashcards')
  }

  if (!latest) return null
  const { chapter, activity } = latest
  return { chapter, activity }
}
