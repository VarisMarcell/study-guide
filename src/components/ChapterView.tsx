import { Link } from 'react-router'
import type { Chapter } from '../content/types'
import AnimationSlot from './AnimationSlot'
import ChapterPager from './ChapterPager'
import ChapterToc from './ChapterToc'
import { chapterHeading, sectionHeadingId } from './chapterLabel'
import Markdown from './Markdown'
import './ChapterView.css'

/**
 * One chapter's page (story #48): its explanations grouped by section, each
 * section's animations, and links to the chapter's practice problems and flash
 * cards. Works with an empty chapter, showing "Coming soon" where content is
 * missing. "On this page" and previous/next chapter links come from story
 * #182.
 *
 * Feature teams plug in by adding content files; they don't edit this page.
 */
export default function ChapterView({ chapter }: { chapter: Chapter }) {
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
              Practice problems ({chapter.problems.length})
            </Link>
          </li>
          <li>
            <Link to={`/flashcards?chapter=${chapter.id}`}>
              Flash cards ({chapter.flashcards.length})
            </Link>
          </li>
        </ul>
      </nav>

      <ChapterToc chapter={chapter} />

      {isEmpty && (
        <p className="chapter-coming-soon">
          Coming soon: content for this chapter is being written.
        </p>
      )}

      {chapter.sections.map((section) => {
        const explanations = chapter.explanations.filter((e) => e.section === section.id)
        const animations = chapter.animations.filter((a) => a.section === section.id)
        const headingId = sectionHeadingId(chapter.id, section.id)
        return (
          <section key={section.id} aria-labelledby={headingId} className="chapter-section">
            <h2 id={headingId}>{section.title}</h2>

            {explanations.length === 0 && animations.length === 0 && (
              <p className="chapter-section-empty">Coming soon.</p>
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
    </article>
  )
}
