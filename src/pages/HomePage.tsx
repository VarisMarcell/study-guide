import { Link } from 'react-router'
import { chapterHeading, chapterLabel } from '../components/chapterLabel'
import { usePageTitle } from '../components/usePageTitle'
import { getChapter, getChapters } from '../content/api'
import type { Chapter } from '../content/types'
import { chapterProgress, lastStudied, type LastStudied } from '../progress/summary'
import { useStudyProgress } from '../progress/useStudyProgress'
import type { StudyProgress } from '../progress/store'
import { siteTitle } from '../site'
import './HomePage.css'

/**
 * Home (stories #47 and #181): a "Continue studying" link to what the student
 * used last, then every chapter in book order with its key topics, the
 * student's progress and links to study it. Single column on phones, a grid
 * on wider screens. Progress comes from this device (#177).
 */
export default function HomePage() {
  usePageTitle()
  const { progress } = useStudyProgress()
  const chapters = getChapters()
  const last = lastStudied(progress)

  return (
    <>
      <h1>{siteTitle()}</h1>
      <p>
        An interactive study guide for the Introduction through Chapter 11: explanations,
        animations, practice problems and flash cards for every chapter.
      </p>

      <ContinueStudying last={last} />

      <ul className="home-chapters" aria-label="Chapters">
        {chapters.map((chapter) => (
          <ChapterCard key={chapter.id} chapter={chapter} progress={progress} />
        ))}
      </ul>
    </>
  )
}

const ACTIVITY_NAMES = { practice: 'Practice problems', flashcards: 'Flash cards' } as const

function ContinueStudying({ last }: { last: LastStudied | null }) {
  const chapter = last && getChapter(last.chapter)
  return (
    <p className="home-continue">
      {last && chapter ? (
        <Link to={`/${last.activity}?chapter=${chapter.id}`}>
          <span className="home-continue-action">Continue studying</span>{' '}
          <span className="home-continue-target">
            {ACTIVITY_NAMES[last.activity]}: {chapterHeading(chapter)}
          </span>
        </Link>
      ) : (
        <Link to="/chapter/intro">
          <span className="home-continue-action">Start with the Introduction</span>
        </Link>
      )}
    </p>
  )
}

export function ChapterCard({ chapter, progress }: { chapter: Chapter; progress: StudyProgress }) {
  const headingId = `home-${chapter.id}`
  const { problemsAnswered, problemsTotal, cardsKnown, cardsTotal } = chapterProgress(
    chapter,
    progress,
  )
  const parts = [
    problemsTotal > 0 && `${problemsAnswered} of ${problemsTotal} problems answered`,
    cardsTotal > 0 && `${cardsKnown} of ${cardsTotal} cards known`,
  ].filter(Boolean)
  const hasContent =
    chapter.explanations.length + chapter.animations.length + problemsTotal + cardsTotal > 0

  return (
    <li className="home-chapter">
      <h2 id={headingId}>
        <Link to={`/chapter/${chapter.id}`}>{chapterLabel(chapter.number, chapter.title)}</Link>
      </h2>

      <p className="home-topics">
        <span className="visually-hidden">Topics: </span>
        {chapter.sections.map((s) => s.title).join(' · ')}
      </p>

      <p className="home-progress">
        {!hasContent ? 'Coming soon' : parts.length > 0 ? parts.join(' · ') : 'Read the chapter'}
      </p>

      <ul className="home-study" aria-labelledby={headingId}>
        {problemsTotal > 0 && (
          <li>
            <Link to={`/practice?chapter=${chapter.id}`}>Practice</Link>
          </li>
        )}
        {cardsTotal > 0 && (
          <li>
            <Link to={`/flashcards?chapter=${chapter.id}`}>Flash cards</Link>
          </li>
        )}
      </ul>
    </li>
  )
}
