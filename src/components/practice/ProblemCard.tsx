import { useEffect, useId, useRef, useState, type FormEvent, type MouseEvent } from 'react'
import type { PracticeProblem } from '../../content/types'
import Button from '../Button'
import './ProblemCard.css'

export interface ProblemCardProps {
  /** The problem to show. The card never imports content itself. */
  problem: PracticeProblem
  /** Shown as the chapter tag, e.g. "1. The Price of Speed". Defaults to the chapter id. */
  chapterLabel?: string
  /** Shown as the section tag, e.g. "Token pricing". Defaults to the section id. */
  sectionLabel?: string
  /**
   * Called each time an answer is checked, with whether it was right. The
   * practice page uses it to save progress (#177); the card stores nothing.
   */
  onAnswer?: (correct: boolean) => void
}

/**
 * One practice problem: pick an answer, check it, read why it is right or
 * wrong, and try again (story #105).
 *
 * - Choices are a <fieldset> of real radio buttons with the question as the
 *   <legend>, so arrow keys, Space and Enter work as in any form.
 * - Nothing is revealed until you check. Then the correct choice is marked
 *   with an icon and the words "Correct answer", never by color alone.
 * - The same button changes from "Check answer" to "Try again", so keyboard
 *   focus is never lost when the state changes.
 * - Feedback is shown in place and announced by the card's own status region.
 *   That is the exception CLAUDE.md allows for results shown in place, so don't
 *   also send it through useAnnounce(): it would be read twice (#29).
 *
 * When showing a different problem, render with `key={problem.id}` so the
 * card starts fresh.
 */
export default function ProblemCard({
  problem,
  chapterLabel,
  sectionLabel,
  onAnswer,
}: ProblemCardProps) {
  const id = useId()
  const formRef = useRef<HTMLFormElement>(null)
  const [selected, setSelected] = useState<number | null>(null)
  const [checked, setChecked] = useState(false)
  // A hint shown before checking, e.g. when nothing is chosen yet.
  const [hint, setHint] = useState('')

  const chosen = selected === null ? undefined : problem.choices[selected]
  const result = checked && chosen ? chosen : undefined

  // Checking disables the choices, and a disabled radio drops keyboard focus
  // to <body>. Move focus to the action button ("Try again") instead.
  useEffect(() => {
    if (!checked) return
    const active = document.activeElement
    const form = formRef.current
    if (form && (!active || active === document.body || form.contains(active))) {
      form.querySelector<HTMLButtonElement>('.problem-card__action')?.focus()
    }
  }, [checked])

  function check(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (checked) return
    if (!chosen) {
      setHint('Choose an answer first.')
      return
    }
    setHint('')
    setChecked(true)
    onAnswer?.(chosen.correct)
  }

  function tryAgain(event: MouseEvent<HTMLButtonElement>) {
    // This click turns the same <button> into the submit button. Without this,
    // the browser would then submit the form and say "Choose an answer first."
    event.preventDefault()
    setSelected(null)
    setChecked(false)
    setHint('')
  }

  return (
    <article className="problem-card" aria-labelledby={`${id}-q`}>
      <p className="problem-card__tags">
        <span className="problem-card__tag">
          <span className="problem-card__sr">Chapter: </span>
          {chapterLabel ?? problem.chapter}
        </span>
        <span className="problem-card__tag">
          <span className="problem-card__sr">Section: </span>
          {sectionLabel ?? problem.section}
        </span>
      </p>

      <form ref={formRef} onSubmit={check} noValidate>
        <fieldset className="problem-card__choices" disabled={checked}>
          <legend id={`${id}-q`} className="problem-card__question">
            {problem.prompt}
          </legend>

          {problem.choices.map((choice, i) => {
            const isChosen = selected === i
            const mark = !checked
              ? null
              : choice.correct
                ? 'correct'
                : isChosen
                  ? 'incorrect'
                  : null
            return (
              <div key={i} className={`problem-card__choice${mark ? ` is-${mark}` : ''}`}>
                <input
                  type="radio"
                  id={`${id}-c${i}`}
                  name={`${id}-choice`}
                  checked={isChosen}
                  onChange={() => {
                    setSelected(i)
                    setHint('')
                  }}
                />
                <label htmlFor={`${id}-c${i}`}>
                  {choice.text}
                  {mark === 'correct' && (
                    <span className="problem-card__mark">
                      <span aria-hidden="true">✓ </span>Correct answer
                    </span>
                  )}
                  {mark === 'incorrect' && (
                    <span className="problem-card__mark">
                      <span aria-hidden="true">✗ </span>Your answer
                    </span>
                  )}
                </label>
              </div>
            )
          })}
        </fieldset>

        <div
          role="status"
          className={`problem-card__feedback${result ? (result.correct ? ' is-correct' : ' is-incorrect') : ''}`}
        >
          {result ? (
            <>
              {/* The verdict sits on its own line, so feedback that already
                  starts with "Right." doesn't read as "Correct. Right." */}
              <strong className="problem-card__verdict">
                <span aria-hidden="true">{result.correct ? '✓ ' : '✗ '}</span>
                {result.correct ? 'Correct' : 'Not quite'}
                <span className="problem-card__sr">: </span>
              </strong>{' '}
              {result.feedback}
            </>
          ) : (
            hint
          )}
        </div>

        {checked ? (
          <Button className="problem-card__action" onClick={tryAgain}>
            Try again
          </Button>
        ) : (
          <Button className="problem-card__action" type="submit" variant="primary">
            Check answer
          </Button>
        )}
      </form>
    </article>
  )
}
