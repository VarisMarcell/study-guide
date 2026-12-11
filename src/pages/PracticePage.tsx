import { useEffect, useId, useRef, useState, type ChangeEvent } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router'
import Button from '../components/Button'
import { chapterLabel } from '../components/chapterLabel'
import EmptyState from '../components/EmptyState'
import ProblemCard from '../components/practice/ProblemCard'
import { missedProblems } from '../components/practice/missed'
import { useAnnounce } from '../components/useAnnounce'
import { usePageTitle } from '../components/usePageTitle'
import WhatsNext from '../components/WhatsNext'
import { getChapter, getChapters, getProblems } from '../content/api'
import type { Chapter, PracticeProblem } from '../content/types'
import ResetProgress from '../progress/ResetProgress'
import { useStudyProgress } from '../progress/useStudyProgress'
import './PracticePage.css'

const ALL = 'all'
/** The URL value for "Only problems I got wrong" (#239). */
const ONLY_MISSED = 'missed'

/** "Ch 5 Practice", "Introduction Practice", or "Practice problems" for all chapters. */
function practiceTitle(chapter: Chapter | undefined) {
  if (!chapter) return 'Practice problems'
  return chapter.number === 0 ? `${chapter.title} Practice` : `Ch ${chapter.number} Practice`
}

/** "3 problems", "1 problem". */
function count(n: number) {
  return `${n} ${n === 1 ? 'problem' : 'problems'}`
}

/**
 * `/practice`, optionally `/practice?chapter=ch05` (story #106).
 *
 * Pick a chapter (or all chapters) and step through its problems one at a
 * time with ProblemCard. The chapter lives in the URL so links from the
 * chapter page and refreshes work; an unknown id falls back to all chapters.
 * A problem id after `#` (`/practice?chapter=ch05#ch05-pp-02`, from search,
 * #234) opens at that problem; the Layout then focuses its question.
 *
 * Story #239 adds "Only problems I got wrong", kept in the URL as
 * `&only=missed`: only problems whose last saved answer was wrong.
 */
export default function PracticePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const linkedId = decodeURIComponent(useLocation().hash.slice(1))
  const chapter = getChapter(searchParams.get('chapter') ?? undefined)
  const onlyMissed = searchParams.get('only') === ONLY_MISSED
  const selectId = useId()
  const toggleId = useId()
  const hintId = useId()
  const toggleRef = useRef<HTMLInputElement>(null)
  const { progress } = useStudyProgress()
  const announce = useAnnounce()
  usePageTitle(practiceTitle(chapter))

  function update(next: { chapter: string | undefined; onlyMissed: boolean }) {
    const query: Record<string, string> = {}
    if (next.chapter) query.chapter = next.chapter
    if (next.onlyMissed) query.only = ONLY_MISSED
    // Replace, not push: arrowing through the <select> changes it on every key
    // press in some browsers, and each step shouldn't be a Back-button entry.
    setSearchParams(query, { replace: true })
  }

  /** Says how many problems the new chapter or filter shows. */
  function announceCount(chapterId: string | undefined, missed: boolean) {
    const all = getProblems(getChapter(chapterId)?.id)
    announce(
      missed
        ? `Showing ${count(missedProblems(all, progress).length)} you got wrong.`
        : `Showing all ${count(all.length)}.`,
    )
  }

  function changeChapter(event: ChangeEvent<HTMLSelectElement>) {
    const value = event.target.value === ALL ? undefined : event.target.value
    update({ chapter: value, onlyMissed })
    // Without the filter, the stepper's "Problem 1 of N" already says the count.
    if (onlyMissed) announceCount(value, true)
  }

  function setOnlyMissed(on: boolean) {
    update({ chapter: chapter?.id, onlyMissed: on })
    announceCount(chapter?.id, on)
  }

  /** The empty state's "Practice all problems" link navigates; this handles the rest. */
  function showAll() {
    announceCount(chapter?.id, false)
    // The link is about to disappear: keep focus on the page.
    toggleRef.current?.focus()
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

        <div className="practice__toggle">
          {/* The box sits inside its label, so the whole row is one 44px-tall target. */}
          <label htmlFor={toggleId}>
            <input
              ref={toggleRef}
              id={toggleId}
              type="checkbox"
              checked={onlyMissed}
              onChange={(event) => setOnlyMissed(event.target.checked)}
              aria-describedby={hintId}
            />
            Only problems I got wrong
          </label>
          <span id={hintId} className="practice__hint">
            Shows problems whose last saved answer was wrong.
          </span>
        </div>
      </div>

      {/* A new key per chapter or filter starts the list again at problem 1. */}
      <ProblemStepper
        key={`${chapter?.id ?? ALL}-${onlyMissed ? ONLY_MISSED : ALL}`}
        chapter={chapter}
        startAt={linkedId}
        onlyMissed={onlyMissed}
        onShowAll={showAll}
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
 *
 * With `onlyMissed` (#239) it picks the problems last answered wrong once, when
 * it opens, so answering one correctly doesn't pull it out mid-round; it's gone
 * the next time the filter is opened.
 */
function ProblemStepper({
  chapter,
  startAt,
  onlyMissed,
  onShowAll,
}: {
  chapter: Chapter | undefined
  startAt?: string
  onlyMissed: boolean
  onShowAll: () => void
}) {
  const chapterProblems = getProblems(chapter?.id)
  const { progress, recordProblem } = useStudyProgress()
  const [allProblems] = useState(() =>
    onlyMissed ? missedProblems(chapterProblems, progress) : chapterProblems,
  )
  // The problems in this round: the whole set, or only the ones missed last time.
  const [round, setRound] = useState(allProblems)
  const [retrying, setRetrying] = useState(onlyMissed)
  // Open at the linked problem, or problem 1 if the link names none in this set.
  const [index, setIndex] = useState(() =>
    Math.max(
      0,
      allProblems.findIndex((p) => p.id === startAt),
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

  if (onlyMissed && chapterProblems.length > 0 && allProblems.length === 0) {
    const where = chapter ? ` in ${chapterLabel(chapter.number, chapter.title)}` : ''
    return (
      <p className="practice__empty">
        {`You have no problems${where} that you got wrong last time. `}
        <Link to={chapter ? `/practice?chapter=${chapter.id}` : '/practice'} onClick={onShowAll}>
          Practice all problems
        </Link>
      </p>
    )
  }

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
          <Button onClick={() => restart(allProblems, onlyMissed)}>Start over</Button>
        </div>

        {chapter && <WhatsNext chapter={chapter} after="practice" />}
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

      {/* The id lets a link (#ch05-pp-02) find this problem. */}
      <div ref={cardRef} id={problem.id}>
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
