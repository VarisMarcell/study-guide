// Story #105: one practice problem you can answer and get feedback on.
// Uses a fixture problem, never real chapter content.
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import ProblemCard from '../src/components/practice/ProblemCard'
import type { PracticeProblem } from '../src/content/types'
import { expectNoA11yViolations } from './a11y'

const problem: PracticeProblem = {
  id: 'ch05-pp-99',
  chapter: 'ch05',
  section: 'fixture-section',
  kind: 'multiple-choice',
  prompt: 'Which fixture answer is right?',
  choices: [
    { text: 'Alpha', correct: false, feedback: 'Alpha is the fixture wrong answer.' },
    { text: 'Bravo', correct: true, feedback: 'Bravo is the fixture right answer.' },
    { text: 'Charlie', correct: false, feedback: 'Charlie is also wrong.' },
  ],
}

function renderCard() {
  const user = userEvent.setup()
  render(<ProblemCard problem={problem} chapterLabel="5. Fixture" sectionLabel="Fixture section" />)
  const group = screen.getByRole('group', { name: 'Which fixture answer is right?' })
  return { user, group }
}

describe('ProblemCard', () => {
  it('shows the question as a group of real radio buttons', () => {
    const { group } = renderCard()
    expect(group.tagName).toBe('FIELDSET')
    expect(within(group).getAllByRole('radio')).toHaveLength(3)
    expect(within(group).getByRole('radio', { name: 'Bravo' })).toBeInTheDocument()
  })

  it('tags the problem with its chapter and section', () => {
    renderCard()
    expect(screen.getByText('5. Fixture')).toBeInTheDocument()
    expect(screen.getByText('Fixture section')).toBeInTheDocument()
  })

  it('falls back to the ids when no labels are given', () => {
    render(<ProblemCard problem={problem} />)
    expect(screen.getByText('ch05')).toBeInTheDocument()
    expect(screen.getByText('fixture-section')).toBeInTheDocument()
  })

  it('reveals nothing before you check', () => {
    renderCard()
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
    expect(screen.queryByText(/Correct answer/)).not.toBeInTheDocument()
    expect(screen.queryByText(/fixture right answer/)).not.toBeInTheDocument()
  })

  it('asks you to choose before checking', async () => {
    const { user } = renderCard()
    await user.click(screen.getByRole('button', { name: 'Check answer' }))
    expect(screen.getByRole('status')).toHaveTextContent('Choose an answer first.')
    expect(screen.queryByText(/Correct answer/)).not.toBeInTheDocument()
  })

  it('marks a right answer "Correct" and shows its feedback', async () => {
    const { user } = renderCard()
    await user.click(screen.getByRole('radio', { name: 'Bravo' }))
    await user.click(screen.getByRole('button', { name: 'Check answer' }))
    expect(screen.getByRole('status')).toHaveTextContent(
      '✓ Correct: Bravo is the fixture right answer.',
    )
    expect(screen.getByText('Correct answer')).toBeInTheDocument()
    expect(screen.queryByText('Your answer')).not.toBeInTheDocument()
  })

  it('marks a wrong answer "Not quite", shows its feedback and points to the right one', async () => {
    const { user } = renderCard()
    await user.click(screen.getByRole('radio', { name: 'Alpha' }))
    await user.click(screen.getByRole('button', { name: 'Check answer' }))
    expect(screen.getByRole('status')).toHaveTextContent(
      '✗ Not quite: Alpha is the fixture wrong answer.',
    )
    // Marked with words (and an icon), not by color alone.
    const right = screen.getByRole('radio', { name: /Bravo.*Correct answer/ })
    const wrong = screen.getByRole('radio', { name: /Alpha.*Your answer/ })
    expect(right).toBeDisabled()
    expect(wrong).toBeChecked()
  })

  it('locks the choices after checking until you try again', async () => {
    const { user } = renderCard()
    await user.click(screen.getByRole('radio', { name: 'Alpha' }))
    await user.click(screen.getByRole('button', { name: 'Check answer' }))
    for (const radio of screen.getAllByRole('radio')) expect(radio).toBeDisabled()
  })

  it('"Try again" clears the answer and the feedback', async () => {
    const { user } = renderCard()
    await user.click(screen.getByRole('radio', { name: 'Alpha' }))
    await user.click(screen.getByRole('button', { name: 'Check answer' }))
    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(screen.getByRole('status')).toBeEmptyDOMElement()
    expect(screen.queryByText(/Correct answer|Your answer/)).not.toBeInTheDocument()
    for (const radio of screen.getAllByRole('radio')) {
      expect(radio).not.toBeChecked()
      expect(radio).toBeEnabled()
    }
    expect(screen.getByRole('button', { name: 'Check answer' })).toBeInTheDocument()
  })

  it('works with only a keyboard, and focus is never lost', async () => {
    const { user } = renderCard()

    // Tab into the group, arrow to the second choice, press Enter to check.
    await user.tab()
    expect(screen.getByRole('radio', { name: 'Alpha' })).toHaveFocus()
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('radio', { name: 'Bravo' })).toBeChecked()
    await user.keyboard('{Enter}')
    expect(screen.getByRole('status')).toHaveTextContent(/Correct:/)

    // Checking disables the radios, so focus moves to "Try again" by itself
    // (a real browser would otherwise drop it to <body>). Space activates it.
    const button = screen.getByRole('button', { name: 'Try again' })
    expect(button).toHaveFocus()
    await user.keyboard(' ')
    expect(screen.getByRole('button', { name: 'Check answer' })).toHaveFocus()
    // Resetting must not also submit the now-empty form.
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
    expect(document.activeElement).not.toBe(document.body)
  })

  it('announces feedback through a polite status region', async () => {
    const { user } = renderCard()
    const status = screen.getByRole('status')
    // The region exists before the answer, so screen readers pick up the change.
    expect(status).toBeInTheDocument()
    await user.click(screen.getByRole('radio', { name: 'Charlie' }))
    await user.click(screen.getByRole('button', { name: 'Check answer' }))
    expect(screen.getByRole('status')).toBe(status)
    expect(status).toHaveTextContent('✗ Not quite: Charlie is also wrong.')
  })

  it('has no axe violations before checking, after a wrong answer, or after a right one', async () => {
    const { user } = renderCard()
    await expectNoA11yViolations()

    await user.click(screen.getByRole('radio', { name: 'Alpha' }))
    await user.click(screen.getByRole('button', { name: 'Check answer' }))
    await expectNoA11yViolations()

    await user.click(screen.getByRole('button', { name: 'Try again' }))
    await user.click(screen.getByRole('radio', { name: 'Bravo' }))
    await user.click(screen.getByRole('button', { name: 'Check answer' }))
    await expectNoA11yViolations()
  })

  it('uses the shared Button for its action', () => {
    renderCard()
    expect(screen.getByRole('button', { name: 'Check answer' })).toHaveClass('btn', 'btn--primary')
  })
})
