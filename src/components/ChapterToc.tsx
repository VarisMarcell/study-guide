import { useId, type MouseEvent } from 'react'
import { useHref } from 'react-router'
import type { Chapter } from '../content/types'
import { sectionHeadingId } from './chapterLabel'
import { scrollShortfall } from './scrollShortfall'

/**
 * "On this page": one link per section of the chapter (story #182).
 *
 * We use hash routing, so a plain `href="#outbox"` would replace the route.
 * Instead each link points at this chapter's own route (so copying it or
 * opening it in a new tab still works) and a click jumps to the section
 * heading and focuses it, without changing the route. The jump is instant,
 * never a smooth scroll, which also respects reduced motion.
 */
type Props = {
  chapter: Chapter
  /**
   * Called before the jump when the page is too short for the section to
   * reach the top (#207). It must add that much space below the content
   * synchronously, so the scroll that follows can use it.
   */
  onNeedRoom?: (pixels: number) => void
}

export default function ChapterToc({ chapter, onNeedRoom }: Props) {
  const chapterHref = useHref(`/chapter/${chapter.id}`)
  const titleId = useId()

  function jumpTo(event: MouseEvent<HTMLAnchorElement>, headingId: string) {
    // Let the browser handle new-tab / new-window clicks.
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return
    }
    event.preventDefault()
    const heading = document.getElementById(headingId)
    if (!heading) return
    heading.setAttribute('tabindex', '-1')
    const shortfall = scrollShortfall(heading)
    if (shortfall > 0) onNeedRoom?.(shortfall)
    heading.scrollIntoView({ block: 'start', behavior: 'instant' })
    heading.focus({ preventScroll: true })
  }

  return (
    <nav aria-labelledby={titleId} className="chapter-toc">
      <p id={titleId} className="chapter-toc-title">
        On this page
      </p>
      <ul>
        {chapter.sections.map((section) => {
          const headingId = sectionHeadingId(chapter.id, section.id)
          return (
            <li key={section.id}>
              <a href={chapterHref} onClick={(event) => jumpTo(event, headingId)}>
                {section.title}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
