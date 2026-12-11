import { getAllItems, type ContentEntry } from '../content/api'
import type { ChapterId } from '../content/types'

/**
 * Search documents for the search & filter epic (#7, story #50).
 *
 * Built only from `getAllItems()` in the content API, never from chapter
 * files, so new content is searchable as soon as it is added. Animations are
 * not searched: their text alternatives sit next to the explanations they
 * illustrate on the chapter page.
 */

export type SearchDocumentType = 'explanation' | 'problem' | 'flashcard'

export interface SearchDocument {
  /** The content item's own id, e.g. `ch05-fc-07` (unique, checked in CI by #44). */
  id: string
  type: SearchDocumentType
  chapterId: ChapterId
  /** A section id from the chapter's meta.ts. */
  section: string
  /** Short label for a result: the explanation title, problem prompt or card front. */
  title: string
  /** Everything else that should match a query. */
  text: string
  /**
   * A hash-route path for `<Link to>`. The part after `#` names what to open
   * and focus: a section (`/chapter/ch05#ch05-retries`), a problem
   * (`/practice?chapter=ch05#ch05-pp-02`) or a card (`/flashcards?chapter=ch05#ch05-fc-07`).
   */
  href: string
}

/** The chapter page's section heading id (see ChapterView), used as the link anchor. */
export function sectionAnchor(chapterId: ChapterId, section: string) {
  return `${chapterId}-${section}`
}

/** One search document per explanation, practice problem and flash card, in book order. */
export function buildSearchDocuments(
  items: readonly ContentEntry[] = getAllItems(),
): SearchDocument[] {
  return items.flatMap((entry): SearchDocument[] => {
    const { id, chapter, section } = entry.item
    const base = { id, chapterId: chapter, section }

    switch (entry.type) {
      case 'explanation':
        return [
          {
            ...base,
            type: 'explanation',
            title: entry.item.title,
            text: entry.item.body,
            href: `/chapter/${chapter}#${sectionAnchor(chapter, section)}`,
          },
        ]
      case 'problem':
        return [
          {
            ...base,
            type: 'problem',
            title: entry.item.prompt,
            text: entry.item.choices.flatMap((c) => [c.text, c.feedback]).join('\n'),
            href: `/practice?chapter=${chapter}#${id}`,
          },
        ]
      case 'flashcard':
        return [
          {
            ...base,
            type: 'flashcard',
            title: entry.item.front,
            text: entry.item.back,
            href: `/flashcards?chapter=${chapter}#${id}`,
          },
        ]
      case 'animation':
        return []
    }
  })
}
