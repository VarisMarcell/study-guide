import { useEffect, useId, useRef, useState, type ChangeEvent } from 'react'
import { Link, useSearchParams } from 'react-router'
import Button from '../components/Button'
import { chapterLabel } from '../components/chapterLabel'
import ProblemCard from '../components/practice/ProblemCard'
import { usePageTitle } from '../components/usePageTitle'
import { getChapter, getChapters, getProblems } from '../content/api'
import type { Chapter, PracticeProblem } from '../content/types'
import ResetProgress from '../progress/ResetProgress'
import { useStudyProgress } from '../progress/useStudyProgress'
import './PracticePage.css'

const ALL = 'all'

/** "Ch 5 Practice", "Introduction Practice", or "Practice problems" for all chapters. */
function practiceTitle(chapter: Chapter | undefined) {
  if (!chapter) return 'Practice problems'
  return chapter.number === 0 ? `${chapter.title} Practice` : `Ch ${chapter.number} Practice`
}

/**
 * `/practice`, optionally `/practice?chapter=ch05` (story #106).
 *
 * Pick a chapter (or all chapters) and step through its problems one at a
 * time with ProblemCard. The chapter lives in the URL so links from the
 * chapter page and refreshes work; an unknown id falls back to all chapters.
 */
export default function PracticePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const chapter = getChapter(searchParams.get('chapter') ?? undefined)
  const selectId = useId()
  usePageTitle(practiceTitle(chapter))

  function changeChapter(event: ChangeEvent<HTMLSelectElement>) {
    const value = event.target.value
    // Replace, not push: arrowing through the <select> changes it on every key
    // press in some browsers, and each step shouldn't be a Back-button entry.
    setSearchParams(value === ALL ? {} : { chapter: value }, { replace: true })
  }

  return (
    <div className="practice">
      <h1>Practice problems</h1>

      <div className="practice__filter">
        <label htmlFor={selectId}>Chapter</label>
        <select id={selectId} value={chapter?.id ?? ALL} onChange={changeChapter}>
          <option value={ALL}>All chapters</option>
          {getChapters().map((c) => (
            <option key={c.id} value={c.id}>
              {chapterLabel(c.number, c.title)}
            </option>
          ))}
        </select>
      </div>

      {/* A new key per chapter starts the list again at problem 1. */}
      <ProblemStepper key={chapter?.id ?? ALL} chapter={chapter} />

      <ResetProgress />
    </div>
  )
}

/** Shows one problem at a time with Previous and Next, for one chapter or all. */
function ProblemStepper({ chapter }: { chapter: Chapter | undefined }) {
  const problems = getProblems(chapter?.id)
  const { recordProblem } = useStudyProgress()
  const [index, setIndex] = useState(0)
  const cardRef = useRef<HTMLDivElement>(null)
  // Only move focus after Previous/Next, never on first render.
  const moved = useRef(false)

  // Previous/Next swap the card under the button, and the button may become
  // disabled, which would drop focus to <body>. Move focus to the new
  // problem's question so a screen reader reads it and Tab goes to its choices.
  useEffect(() => {
    if (!moved.current) return
    moved.current = false
    const question = cardRef.current?.querySelector<HTMLElement>('legend')
    if (question) {
      question.tabIndex = -1
      question.focus()
    }
  }, [index])

  if (problems.length === 0) {
    return (
      <p className="practice__empty">
        {chapter
          ? `${chapterLabel(chapter.number, chapter.title)} has no practice problems yet. `
          : 'There are no practice problems yet. '}
        {chapter && <Link to="/practice">Practice all chapters</Link>}
      </p>
    )
  }

  const problem = problems[index]
  const labels = labelsFor(problem)

  function go(step: number) {
    moved.current = true
    setIndex((i) => Math.min(Math.max(i + step, 0), problems.length - 1))
  }

  return (
    <section className="practice__stepper" aria-label="Problems">
      <p className="practice__progress" aria-live="polite">
        Problem {index + 1} of {problems.length}
      </p>

      <div ref={cardRef}>
        <ProblemCard
          key={problem.id}
          problem={problem}
          {...labels}
          onAnswer={(correct) => recordProblem(problem.id, correct)}
        />
      </div>

      <div className="practice__nav">
        <Button onClick={() => go(-1)} disabled={index === 0}>
          <span aria-hidden="true">← </span>Previous
        </Button>
        <Button onClick={() => go(1)} disabled={index === problems.length - 1}>
          Next<span aria-hidden="true"> →</span>
        </Button>
      </div>
    </section>
  )
}

/** The chapter and section names ProblemCard shows as tags. */
function labelsFor(problem: PracticeProblem) {
  const chapter = getChapter(problem.chapter)
  return {
    chapterLabel: chapter ? chapterLabel(chapter.number, chapter.title) : undefined,
    sectionLabel: chapter?.sections.find((s) => s.id === problem.section)?.title,
  }
}
