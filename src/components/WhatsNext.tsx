import { useId } from 'react'
import { Link } from 'react-router'
import { getChapters } from '../content/api'
import type { Chapter } from '../content/types'
import { chapterShortName } from './chapterLabel'
import { SUGGESTION_PATH } from './suggestChapter'
import './WhatsNext.css'

/** A way to study a chapter. */
type Activity = 'practice' | 'flashcards'

/** The link's words, e.g. "Practice Ch 6: Three of Five". Never just "Next". */
const LINK_TEXT: Record<Activity, (name: string) => string> = {
  practice: (name) => `Practice ${name}`,
  flashcards: (name) => `Flash cards for ${name}`,
}

/**
 * "What's next" after finishing one chapter's practice problems or flash cards
 * (story #238): the same chapter's other activity, then the next chapter's same
 * activity. Chapter 11 has no next chapter, so it offers Home instead. In "All
 * chapters" mode there is no chapter to follow, so pages don't render this.
 *
 * The next chapter is the same page with a different `?chapter=`, so the links
 * pass `moveFocus`, and the Layout moves focus to the page's <h1>.
 */
export default function WhatsNext({ chapter, after }: { chapter: Chapter; after: Activity }) {
  const headingId = useId()
  const chapters = getChapters()
  const next = chapters[chapters.findIndex((c) => c.id === chapter.id) + 1]
  const other: Activity = after === 'practice' ? 'flashcards' : 'practice'

  return (
    <nav aria-labelledby={headingId} className="whats-next no-print">
      <h2 id={headingId}>What's next</h2>
      <ul>
        <li>
          <StudyLink chapter={chapter} activity={other} />
        </li>
        <li>
          {next ? (
            <StudyLink chapter={next} activity={after} />
          ) : (
            <Link to="/">Back to the Home page</Link>
          )}
        </li>
      </ul>
    </nav>
  )
}

function StudyLink({ chapter, activity }: { chapter: Chapter; activity: Activity }) {
  return (
    <Link to={SUGGESTION_PATH[activity](chapter.id)} state={{ moveFocus: true }}>
      {LINK_TEXT[activity](chapterShortName(chapter))}
    </Link>
  )
}
