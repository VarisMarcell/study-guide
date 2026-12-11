import { useEffect, useId, useRef, useState, type ChangeEvent } from 'react'
import { Link, useSearchParams } from 'react-router'
import Button from '../components/Button'
import { chapterLabel } from '../components/chapterLabel'
import EmptyState from '../components/EmptyState'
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
 * `/practice`, optionally `/practice?chapter=ch05` (story #106), and
 * `&item=<id>` to open one problem, as search results do (#234).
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
      <ProblemStepper
        key={chapter?.id ?? ALL}
        chapter={chapter}
        startId={searchParams.get('item') ?? undefined}
      />

      <ResetProgress />
    </div>
  )
}

type Focus = 'question' | 'summary' | null

/**
 * Shows one problem at a time with Previous and Next, for one chapter or all.
 * On the last problem, Finish shows a score summary (story #179) from which
 * you can go back to any problem, retry only the missed ones, or start over.
 */
function ProblemStepper({
  chapter,
  startId,
}: {
  chapter: Chapter | undefined
  /** Start at this problem instead of the first; unknown ids start at 1. */
  startId?: string
}) {
  const allProblems = getProblems(chapter?.id)
  const { recordProblem } = useStudyProgress()
  // The problems in this round: the whole set, or only the ones missed last time.
  const [round, setRound] = useState(allProblems)
  const [retrying, setRetrying] = useState(false)
  const [index, setIndex] = useState(() =>
    Math.max(
      allProblems.findIndex((p) => p.id === startId),
      0,
    ),
  )
  const [finished, setFinished] = useState(false)
  // The first answer to each problem in this round decides the score, so
  // "Try again" until it's right still counts as missed.
  const [results, setResults] = useState<Record<string, boolean>>({})
  const cardRef = useRef<HTMLDivElement>(null)
  const summaryRef = useRef<HTMLHeadingElement>(null)
  const summaryId = useId()
  // Where focus goes after the next render; never on first render.
  const focusNext = useRef<Focus>(null)

  // Opened at a given problem (a search result, #234): mark its question so
  // the Layout focuses it on arrival instead of the <h1>, and a screen reader
  // reads the problem that was asked for. This effect runs before the
  // Layout's, because children's effects run first.
  const openedAt = useRef(allProblems.some((p) => p.id === startId))
  useEffect(() => {
    if (!openedAt.current) return
    openedAt.current = false
    cardRef.current?.querySelector('legend')?.setAttribute('data-arrival-focus', '')
  }, [])

  // Previous/Next swap the card under the button, and the button may become
  // disabled, which would drop focus to <body>. Move focus to the new
  // problem's question so a screen reader reads it and Tab goes to its choices.
  // Finish replaces the stepper with the summary, so focus its heading, which
  // holds the score.
  useEffect(() => {
    const target = focusNext.current
    if (!target) return
    focusNext.current = null
    if (target === 'summary') {
      summaryRef.current?.focus()
      return
    }
    const question = cardRef.current?.querySelector<HTMLElement>('legend')
    if (question) {
      question.tabIndex = -1
      question.focus()
    }
  })

  if (allProblems.length === 0) {
    return (
      <EmptyState suggest="practice" chapterId={chapter?.id}>
        {chapter
          ? `Coming soon: ${chapterLabel(chapter.number, chapter.title)} has no practice problems yet. `
          : 'Coming soon: there are no practice problems yet. '}
        {chapter && <Link to="/practice">Practice all chapters</Link>}
      </EmptyState>
    )
  }

  function go(step: number) {
    focusNext.current = 'question'
    setIndex((i) => Math.min(Math.max(i + step, 0), round.length - 1))
  }

  function answer(id: string, correct: boolean) {
    recordProblem(id, correct)
    setResults((r) => (id in r ? r : { ...r, [id]: correct }))
  }

  function finish() {
    focusNext.current = 'summary'
    setFinished(true)
  }

  function goTo(i: number) {
    focusNext.current = 'question'
    setIndex(i)
    setFinished(false)
  }

  function restart(problems: PracticeProblem[], onlyMissed: boolean) {
    focusNext.current = 'question'
    setRound(problems)
    setRetrying(onlyMissed)
    setResults({})
    setIndex(0)
    setFinished(false)
  }

  if (finished) {
    const missed = round.filter((p) => results[p.id] !== true)
    const right = round.length - missed.length
    return (
      <section className="practice__summary" aria-labelledby={summaryId}>
        <h2 id={summaryId} ref={summaryRef} tabIndex={-1}>
          You got {right} of {round.length} right
        </h2>
        <p>
          {missed.length === 0
            ? 'You answered every problem correctly on the first try.'
            : 'A problem counts as right only if your first answer was correct.'}
        </p>

        <ol className="practice__results">
          {round.map((p, i) => {
            const result = results[p.id]
            const status = result === true ? 'right' : result === false ? 'missed' : 'unanswered'
            return (
              <li key={p.id} className={`practice__result is-${status}`}>
                <span className="practice__result-status">
                  <span aria-hidden="true">
                    {status === 'right' ? '✓ ' : status === 'missed' ? '✗ ' : '– '}
                  </span>
                  {status === 'right' ? 'Right' : status === 'missed' ? 'Missed' : 'Not answered'}
                  <span className="practice__sr">:</span>
                </span>{' '}
                <span className="practice__result-prompt">{p.prompt}</span>{' '}
                <Button size="compact" onClick={() => goTo(i)}>
                  Go to problem {i + 1}
                </Button>
              </li>
            )
          })}
        </ol>

        <div className="practice__nav">
          {missed.length > 0 && (
            <Button variant="primary" onClick={() => restart(missed, true)}>
              Retry missed problems
            </Button>
          )}
          <Button onClick={() => restart(allProblems, false)}>Start over</Button>
        </div>
      </section>
    )
  }

  const problem = round[index]
  const labels = labelsFor(problem)
  const last = index === round.length - 1

  return (
    <section className="practice__stepper" aria-label="Problems">
      <p className="practice__progress" aria-live="polite">
        {retrying && 'Missed problems: '}
        Problem {index + 1} of {round.length}
      </p>

      <div ref={cardRef}>
        <ProblemCard
          key={problem.id}
          problem={problem}
          {...labels}
          onAnswer={(correct) => answer(problem.id, correct)}
        />
      </div>

      <div className="practice__nav">
        <Button onClick={() => go(-1)} disabled={index === 0}>
          <span aria-hidden="true">← </span>Previous
        </Button>
        {last ? (
          <Button variant="primary" onClick={finish}>
            Finish
          </Button>
        ) : (
          <Button onClick={() => go(1)}>
            Next<span aria-hidden="true"> →</span>
          </Button>
        )}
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
