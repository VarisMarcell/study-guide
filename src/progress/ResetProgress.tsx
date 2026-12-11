import { useEffect, useId, useRef, useState } from 'react'
import Button from '../components/Button'
import { useAnnounce } from '../components/useAnnounce'
import './ResetProgress.css'
import { useStudyProgress } from './useStudyProgress'

/**
 * Says what progress is saved on this device and lets the student delete it,
 * after a confirm step (story #177).
 *
 * - Focus moves to "Cancel" when the confirm step opens (the safe choice),
 *   and back to "Reset my progress" when it closes, so it's never lost.
 * - The result is announced with useAnnounce(); the Layout renders the region.
 */
export default function ResetProgress() {
  const { progress, reset } = useStudyProgress()
  const announce = useAnnounce()
  const [confirming, setConfirming] = useState(false)
  const headingId = useId()
  const sectionRef = useRef<HTMLElement>(null)
  // Only move focus after the student opens or closes the confirm step.
  const toggled = useRef(false)

  useEffect(() => {
    if (!toggled.current) return
    toggled.current = false
    // Button doesn't take a ref, so find the button to focus by its marker.
    sectionRef.current?.querySelector<HTMLButtonElement>('[data-focus-after-toggle]')?.focus()
  }, [confirming])

  function setConfirmingAndFocus(value: boolean) {
    toggled.current = true
    setConfirming(value)
  }

  function confirmReset() {
    reset()
    setConfirmingAndFocus(false)
    announce('Your saved progress was reset.')
  }

  const problems = Object.keys(progress.problems).length
  const cards = Object.keys(progress.flashcards).length

  return (
    <section ref={sectionRef} className="reset-progress" aria-labelledby={headingId}>
      <h2 id={headingId}>Your saved progress</h2>
      <p>
        {summary(problems, cards)} Progress is saved in this browser only, so it won’t follow you to
        another device.
      </p>

      {confirming ? (
        <div className="reset-progress__confirm">
          <p>
            <strong>Delete all saved progress on this device?</strong> This can’t be undone.
          </p>
          <div className="reset-progress__actions">
            <Button variant="primary" onClick={confirmReset}>
              Yes, reset my progress
            </Button>
            <Button data-focus-after-toggle onClick={() => setConfirmingAndFocus(false)}>
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <Button data-focus-after-toggle onClick={() => setConfirmingAndFocus(true)}>
          Reset my progress
        </Button>
      )}
    </section>
  )
}

function summary(problems: number, cards: number): string {
  if (problems === 0 && cards === 0) return 'Nothing is saved yet.'
  const parts = [plural(problems, 'problem') + ' answered']
  if (cards > 0) parts.push(plural(cards, 'flash card') + ' marked')
  return `${parts.join(', ')}.`
}

function plural(n: number, noun: string): string {
  return `${n} ${noun}${n === 1 ? '' : 's'}`
}
