import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { Chapter, ChapterId } from '../content/types'
import { chapterHeading } from './chapterLabel'
import {
  SUGGESTION_NOUN,
  SUGGESTION_PATH,
  suggestChapter,
  type SuggestionKind,
} from './suggestChapter'
import './EmptyState.css'

type EmptyStateProps = {
  /** The message, in plain language, e.g. "Coming soon: this chapter is being written." */
  children: ReactNode
  /** Suggest a chapter that has this kind of content. Leave out for no suggestion. */
  suggest?: SuggestionKind
  /** The chapter being shown, so it isn't suggested to itself. */
  chapterId?: ChapterId
  /** Chapters to pick a suggestion from. Defaults to every chapter; tests pass their own. */
  chapters?: readonly Chapter[]
}

/**
 * The one "Coming soon" / "nothing here yet" message (story #186), used by the
 * chapter, practice and flash-card pages. It says what's missing and, when
 * asked to, links to a chapter that does have that kind of content, so the
 * student is never left at a dead end.
 */
export default function EmptyState({ children, suggest, chapterId, chapters }: EmptyStateProps) {
  const suggestion = suggest && suggestChapter(suggest, chapterId, chapters)
  return (
    <div className="empty-state">
      <p>{children}</p>
      {suggest && suggestion && (
        <p>
          Try <Link to={SUGGESTION_PATH[suggest](suggestion.id)}>{chapterHeading(suggestion)}</Link>
          , which has {SUGGESTION_NOUN[suggest]} ready.
        </p>
      )}
    </div>
  )
}
