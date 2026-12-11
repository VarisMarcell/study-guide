import { Link } from 'react-router'
import { getChapters } from '../content/api'
import type { ChapterId } from '../content/types'
import { chapterLabel } from './chapterLabel'

/**
 * "← Previous chapter" and "Next chapter →" at the bottom of a chapter page
 * (story #182). The Introduction has no previous chapter and Chapter 11 no
 * next. Following a link moves focus to the new page's <h1> (Layout, #22).
 *
 * The `{' '}` between the two lines keeps the accessible name readable
 * ("Previous chapter 4. Code to Production"); in a flex column it's invisible.
 */
export default function ChapterPager({ chapterId }: { chapterId: ChapterId }) {
  const chapters = getChapters()
  const index = chapters.findIndex((c) => c.id === chapterId)
  const previous = index > 0 ? chapters[index - 1] : undefined
  const next = index >= 0 && index < chapters.length - 1 ? chapters[index + 1] : undefined

  if (!previous && !next) return null

  return (
    <nav aria-label="Previous and next chapter" className="chapter-pager">
      <ul>
        {previous && (
          <li className="chapter-pager-previous">
            <Link to={`/chapter/${previous.id}`} rel="prev">
              <span className="chapter-pager-direction">
                <span aria-hidden="true">← </span>Previous chapter
              </span>{' '}
              <span className="chapter-pager-name">
                {chapterLabel(previous.number, previous.title)}
              </span>
            </Link>
          </li>
        )}
        {next && (
          <li className="chapter-pager-next">
            <Link to={`/chapter/${next.id}`} rel="next">
              <span className="chapter-pager-direction">
                Next chapter<span aria-hidden="true"> →</span>
              </span>{' '}
              <span className="chapter-pager-name">{chapterLabel(next.number, next.title)}</span>
            </Link>
          </li>
        )}
      </ul>
    </nav>
  )
}
