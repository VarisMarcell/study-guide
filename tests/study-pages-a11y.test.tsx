// Story #29: the Practice and Flash cards pages, checked inside the real Layout
// with a keyboard and the way a screen reader gets results. Each state a student
// reaches (question, answer checked, card flipped) is run through axe.
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { getFlashcards, getProblems } from '../src/content/api'
import { routes } from '../src/routes'
import { expectNoA11yViolations } from './a11y'

function renderPage(path: string) {
  const user = userEvent.setup()
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  const view = render(<RouterProvider router={router} />)
  return { user, ...view }
}

/** The Layout's shared polite region from useAnnounce() (#28). */
const sharedStatus = (container: HTMLElement) =>
  [...container.querySelectorAll('[role="status"]')].find((el) => !el.closest('main'))

const button = (name: string | RegExp) => screen.getByRole('button', { name })

describe('Practice page', () => {
  const problems = getProblems('ch01')
  const first = problems[0]
  const correct = first.choices.find((c) => c.correct)!
  const wrong = first.choices.find((c) => !c.correct)!

  it('groups the choices in a fieldset named by the question', async () => {
    const { container } = renderPage('/practice?chapter=ch01')
    const group = screen.getByRole('group', { name: first.prompt })
    expect(group.tagName).toBe('FIELDSET')
    expect(within(group).getAllByRole('radio')).toHaveLength(first.choices.length)
    await expectNoA11yViolations(container)
  })

  it('answers, checks, reads feedback and tries again with only a keyboard', async () => {
    const { user, container } = renderPage('/practice?chapter=ch01')
    // Start after the filters: the chapter select and "Only problems I got wrong" (#239).
    screen.getByRole('checkbox', { name: 'Only problems I got wrong' }).focus()

    await user.tab()
    expect(screen.getAllByRole('radio')[0]).toHaveFocus()
    // Space picks the focused choice; arrow keys move through them, as in any radio group.
    await user.keyboard(' ')
    expect(screen.getAllByRole('radio')[0]).toBeChecked()
    const target = first.choices.indexOf(wrong)
    for (let i = 0; i < target; i++) await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('radio', { name: wrong.text })).toBeChecked()

    await user.keyboard('{Enter}')
    // The result is in the card's own status region, with a word, not only a color.
    const feedback = within(screen.getByRole('article')).getByRole('status')
    expect(feedback).toHaveTextContent('Not quite')
    expect(feedback).toHaveTextContent(wrong.feedback)
    expect(screen.getByText('Correct answer')).toBeInTheDocument()
    // Focus moved off the now-disabled choices onto Try again.
    expect(button('Try again')).toHaveFocus()
    await expectNoA11yViolations(container)

    await user.keyboard('{Enter}')
    expect(button('Check answer')).toHaveFocus()
    expect(screen.getByRole('radio', { name: wrong.text })).not.toBeChecked()
  })

  it('announces feedback once: in the card, not also through the shared announcer', async () => {
    const { user, container } = renderPage('/practice?chapter=ch01')
    await user.click(screen.getByRole('radio', { name: correct.text }))
    await user.click(button('Check answer'))
    expect(within(screen.getByRole('article')).getByRole('status')).toHaveTextContent('Correct')
    await new Promise((r) => setTimeout(r, 200))
    expect(sharedStatus(container)).toBeEmptyDOMElement()
    await expectNoA11yViolations(container)
  })

  it('moves focus to the next question when Next is pressed', async () => {
    const { user } = renderPage('/practice?chapter=ch01')
    await user.click(button(/Next/))
    expect(screen.getByText(`Problem 2 of ${problems.length}`)).toBeInTheDocument()
    const question = screen.getByText(problems[1].prompt)
    expect(question.tagName).toBe('LEGEND')
    expect(question).toHaveFocus()
  })
})

describe('Flash cards page', () => {
  const [card] = getFlashcards('ch01')

  it('announces a flip through the shared announcer and passes axe on both sides', async () => {
    const { user, container } = renderPage('/flashcards?chapter=ch01')
    await expectNoA11yViolations(container)
    // Only the Layout's live regions: the deck has none of its own.
    expect(container.querySelectorAll('[aria-live="polite"]')).toHaveLength(1)

    screen.getByRole('combobox', { name: 'Chapter' }).focus()
    await user.tab() // "Only cards I'm still learning" (#178)
    await user.tab() // "Print all … cards" (#185)
    await user.tab()
    await user.tab()
    expect(button('Show answer')).toHaveFocus()
    await user.keyboard('{Enter}')

    expect(button('Show question')).toHaveFocus()
    await waitFor(() => expect(sharedStatus(container)).toHaveTextContent(`Answer: ${card.back}`))
    await expectNoA11yViolations(container)

    await user.tab()
    await user.keyboard(' ')
    await waitFor(() => expect(sharedStatus(container)).toHaveTextContent(/^Card 2 of \d+\./))
  })
})
