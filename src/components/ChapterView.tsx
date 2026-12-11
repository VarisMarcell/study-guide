import { useState } from 'react'
import { flushSync } from 'react-dom'
import { Link } from 'react-router'
import type { Chapter } from '../content/types'
import { chapterProgress } from '../progress/summary'
import { useStudyProgress } from '../progress/useStudyProgress'
import AnimationSlot from './AnimationSlot'
import ChapterPager from './ChapterPager'
import ChapterToc from './ChapterToc'
import EmptyState from './EmptyState'
import { chapterHeading, sectionHeadingId } from './chapterLabel'
import Markdown from './Markdown'
import './ChapterView.css'

/**
 * One chapter's page (story #48): its explanations grouped by section, each
 * section's animations, and links to the chapter's practice problems and flash
 * cards. Works with an empty chapter, showing "Coming soon" where content is
 * missing. "On this page" and previous/next chapter links come from story
 * #182. The study links show the student's saved progress (#236), from the
 * same `chapterProgress()` as Home.
 *
 * Feature teams plug in by adding content files; they don't edit this page.
 */
export default function ChapterView({ chapter }: { chapter: Chapter }) {
  // Extra space below the page so "On this page" can bring the last sections
  // to the top (#207). Added only when a jump needs it, and tied to the
  // chapter it was added for, so moving to another chapter starts with none.
  const [room, setRoom] = useState({ chapterId: chapter.id, pixels: 0 })
  const roomPixels = room.chapterId === chapter.id ? room.pixels : 0

  function addRoom(pixels: number) {
    // Synchronous, so the scroll right after this sees the taller page.
    flushSync(() => setRoom({ chapterId: chapter.id, pixels: roomPixels + pixels }))
  }

  const { progress } = useStudyProgress()
  const { problemsAnswered, problemsTotal, cardsKnown, cardsTotal } = chapterProgress(
    chapter,
    progress,
  )
  // Show "x of y" only once the student has started that activity here, so a
  // first-time visitor sees the totals rather than "0 of 12". A card marked
  // "still learning" counts as started, so "0 of 20 known" is shown then.
  const practiceStarted = problemsAnswered > 0
  const cardsStarted = chapter.flashcards.some((c) => progress.flashcards[c.id])

  const isEmpty =
    chapter.explanations.length === 0 &&
    chapter.animations.length === 0 &&
    chapter.problems.length === 0 &&
    chapter.flashcards.length === 0

  return (
    <article className="chapter">
      <h1>{chapterHeading(chapter)}</h1>

      <nav aria-label="Study this chapter" className="chapter-study">
        <ul>
          <li>
            <Link to={`/practice?chapter=${chapter.id}`}>
              {practiceStarted
                ? `Practice problems: ${problemsAnswered} of ${problemsTotal} answered`
                : `Practice problems (${problemsTotal})`}
            </Link>
          </li>
          <li>
            <Link to={`/flashcards?chapter=${chapter.id}`}>
              {cardsStarted
                ? `Flash cards: ${cardsKnown} of ${cardsTotal} known`
                : `Flash cards (${cardsTotal})`}
            </Link>
          </li>
        </ul>
      </nav>

      <ChapterToc chapter={chapter} onNeedRoom={addRoom} />

      {isEmpty && (
        <EmptyState suggest="chapter" chapterId={chapter.id}>
          Coming soon: content for this chapter is being written.
        </EmptyState>
      )}

      {chapter.sections.map((section) => {
        const explanations = chapter.explanations.filter((e) => e.section === section.id)
        const animations = chapter.animations.filter((a) => a.section === section.id)
        const headingId = sectionHeadingId(chapter.id, section.id)
        return (
          <section key={section.id} aria-labelledby={headingId} className="chapter-section">
            <h2 id={headingId}>{section.title}</h2>

            {explanations.length === 0 && animations.length === 0 && (
              <EmptyState>Coming soon.</EmptyState>
            )}

            {explanations.map((explanation) => (
              <div key={explanation.id} className="chapter-explanation">
                <h3>{explanation.title}</h3>
                <Markdown>{explanation.body}</Markdown>
              </div>
            ))}

            {animations.map((animation) => (
              <AnimationSlot key={animation.id} entry={animation} />
            ))}
          </section>
        )
      })}

      <ChapterPager chapterId={chapter.id} />

      {roomPixels > 0 && (
        <div aria-hidden="true" className="chapter-scroll-room" style={{ height: roomPixels }} />
      )}
    </article>
  )
}
