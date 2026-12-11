// Story #106: the practice page at /practice with a chapter filter.
// api.ts is mocked with fixture chapters, so these tests never depend on real content.
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import type { Chapter, ChapterId, PracticeProblem } from '../src/content/types'
import PracticePage from '../src/pages/PracticePage'
import { expectNoA11yViolations } from './a11y'

function problem(chapter: ChapterId, n: number): PracticeProblem {
  return {
    id: `${chapter}-pp-0${n}`,
    chapter,
    section: 'fixture-section',
    kind: 'multiple-choice',
    prompt: `${chapter} fixture question ${n}?`,
    choices: [
      { text: 'Right', correct: true, feedback: 'Right fixture feedback.' },
      { text: 'Wrong', correct: false, feedback: 'Wrong fixture feedback.' },
    ],
  }
}

function chapter(id: ChapterId, number: number, title: string, count: number): Chapter {
  return {
    id,
    number,
    title,
    sections: [{ id: 'fixture-section', title: 'Fixture section' }],
    explanations: [],
    animations: [],
    problems: Array.from({ length: count }, (_, i) => problem(id, i + 1)),
    flashcards: [],
  }
}

vi.mock('../src/content/api', async () => {
  const actual = await vi.importActual<typeof import('../src/content/api')>('../src/content/api')
  return actual.createContentApi([
    chapter('intro', 0, 'Fixture Intro', 0),
    chapter('ch01', 1, 'Fixture One', 3),
    chapter('ch02', 2, 'Fixture Two', 1),
  ])
})

function Location() {
  const { pathname, search } = useLocation()
  return <output data-testid="location">{pathname + search}</output>
}

function renderPage(path = '/practice') {
  const user = userEvent.setup()
  const result = render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/practice" element={<PracticePage />} />
      </Routes>
      <Location />
    </MemoryRouter>,
  )
  return { user, ...result }
}

const question = (text: string) => screen.getByRole('group', { name: text })
const select = () => screen.getByRole('combobox', { name: 'Chapter' })
const location = () => screen.getByTestId('location')

describe('PracticePage', () => {
  it('has one h1, a labelled chapter select and no a11y violations', async () => {
    const { container } = renderPage()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    const options = screen.getAllByRole('option').map((o) => o.textContent)
    expect(options).toEqual(['All chapters', 'Fixture Intro', '1. Fixture One', '2. Fixture Two'])
    await expectNoA11yViolations(container)
  })

  it('shows every chapter’s problems when no chapter is chosen', () => {
    renderPage()
    expect(select()).toHaveValue('all')
    expect(screen.getByText('Problem 1 of 4')).toBeInTheDocument()
    expect(question('ch01 fixture question 1?')).toBeInTheDocument()
    expect(document.title).toBe('Practice problems – CPTR-495 Study Guide')
  })

  it('reads the chapter from the URL', () => {
    renderPage('/practice?chapter=ch02')
    expect(select()).toHaveValue('ch02')
    expect(screen.getByText('Problem 1 of 1')).toBeInTheDocument()
    expect(question('ch02 fixture question 1?')).toBeInTheDocument()
    expect(document.title).toBe('Ch 2 Practice – CPTR-495 Study Guide')
  })

  it('starts at the problem named in the URL, as search results link (#212)', () => {
    renderPage('/practice?chapter=ch01&problem=ch01-pp-02')
    expect(screen.getByText('Problem 2 of 3')).toBeInTheDocument()
    expect(question('ch01 fixture question 2?')).toBeInTheDocument()
  })

  it('starts at problem 1 for a problem id that isn’t in the set', () => {
    renderPage('/practice?chapter=ch02&problem=ch01-pp-02')
    expect(screen.getByText('Problem 1 of 1')).toBeInTheDocument()
    expect(question('ch02 fixture question 1?')).toBeInTheDocument()
  })

  it('tags each problem with its chapter and section names', () => {
    renderPage('/practice?chapter=ch01')
    const card = within(screen.getByRole('article'))
    expect(card.getByText('1. Fixture One')).toBeInTheDocument()
    expect(card.getByText('Fixture section')).toBeInTheDocument()
  })

  it('falls back to all chapters for an unknown chapter id', () => {
    renderPage('/practice?chapter=ch99')
    expect(select()).toHaveValue('all')
    expect(screen.getByText('Problem 1 of 4')).toBeInTheDocument()
  })

  it('choosing a chapter updates the URL and starts at problem 1', async () => {
    const { user } = renderPage()
    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByText('Problem 2 of 4')).toBeInTheDocument()

    await user.selectOptions(select(), 'ch02')
    expect(location()).toHaveTextContent('/practice?chapter=ch02')
    expect(screen.getByText('Problem 1 of 1')).toBeInTheDocument()
    expect(question('ch02 fixture question 1?')).toBeInTheDocument()
    // Changing a <select> keeps focus on it (WCAG 3.2.2), never on <body>.
    expect(select()).toHaveFocus()

    await user.selectOptions(select(), 'all')
    expect(location()).toHaveTextContent(/^\/practice$/)
  })

  it('steps with Next and Previous, moving focus to the new question', async () => {
    const { user } = renderPage('/practice?chapter=ch01')
    const previous = screen.getByRole('button', { name: 'Previous' })
    const next = screen.getByRole('button', { name: 'Next' })
    expect(previous).toBeDisabled()

    await user.click(next)
    expect(screen.getByText('Problem 2 of 3')).toBeInTheDocument()
    expect(screen.getByText('ch01 fixture question 2?')).toHaveFocus()

    await user.click(next)
    expect(screen.getByText('Problem 3 of 3')).toBeInTheDocument()
    // On the last problem, Next becomes Finish; the question has focus.
    expect(screen.queryByRole('button', { name: 'Next' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Finish' })).toBeInTheDocument()
    expect(screen.getByText('ch01 fixture question 3?')).toHaveFocus()

    await user.click(screen.getByRole('button', { name: 'Previous' }))
    expect(screen.getByText('Problem 2 of 3')).toBeInTheDocument()
    expect(screen.getByText('ch01 fixture question 2?')).toHaveFocus()
  })

  it('starts each problem fresh', async () => {
    const { user } = renderPage('/practice?chapter=ch01')
    await user.click(screen.getByRole('radio', { name: 'Right' }))
    await user.click(screen.getByRole('button', { name: 'Check answer' }))
    expect(screen.getByText(/Right fixture feedback/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.queryByText(/Right fixture feedback/)).not.toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Right' })).not.toBeChecked()
  })

  it('works with only a keyboard', async () => {
    const { user } = renderPage('/practice?chapter=ch01')
    await user.tab()
    expect(select()).toHaveFocus()
    await user.tab()
    expect(screen.getByRole('radio', { name: 'Right' })).toHaveFocus()
    await user.tab() // Check answer
    await user.tab() // Previous is disabled, so Next is next
    expect(screen.getByRole('button', { name: 'Next' })).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(screen.getByText('ch01 fixture question 2?')).toHaveFocus()
  })

  it('shows a clear message for a chapter with no problems yet', async () => {
    const { container } = renderPage('/practice?chapter=intro')
    expect(screen.getByText(/Fixture Intro has no practice problems yet/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Practice all chapters' })).toHaveAttribute(
      'href',
      '/practice',
    )
    expect(screen.queryByRole('button', { name: 'Next' })).not.toBeInTheDocument()
    expect(document.title).toBe('Fixture Intro Practice – CPTR-495 Study Guide')
    await expectNoA11yViolations(container)
  })

  describe('score summary (#179)', () => {
    /** Answers the current problem, then goes on with Next or Finish. */
    async function answer(user: ReturnType<typeof userEvent.setup>, choice: 'Right' | 'Wrong') {
      await user.click(screen.getByRole('radio', { name: choice }))
      await user.click(screen.getByRole('button', { name: 'Check answer' }))
      const finish = screen.queryByRole('button', { name: 'Finish' })
      await user.click(finish ?? screen.getByRole('button', { name: 'Next' }))
    }

    const summary = () => screen.getByRole('heading', { level: 2, name: /^You got/ })
    const results = () =>
      within(screen.getAllByRole('list')[0])
        .getAllByRole('listitem')
        .map((li) => li.textContent)

    it('shows the score in a focused heading and marks each problem in words', async () => {
      const { user, container } = renderPage('/practice?chapter=ch01')
      await answer(user, 'Right')
      await answer(user, 'Wrong')
      await answer(user, 'Right')

      expect(summary()).toHaveTextContent('You got 2 of 3 right')
      expect(summary()).toHaveFocus()
      expect(results()).toEqual([
        '✓ Right: ch01 fixture question 1? Go to problem 1',
        '✗ Missed: ch01 fixture question 2? Go to problem 2',
        '✓ Right: ch01 fixture question 3? Go to problem 3',
      ])
      await expectNoA11yViolations(container)
    })

    it('counts only the first answer, and unanswered problems as not answered', async () => {
      const { user } = renderPage('/practice?chapter=ch01')
      // Wrong, then Try again and Right: still missed.
      await user.click(screen.getByRole('radio', { name: 'Wrong' }))
      await user.click(screen.getByRole('button', { name: 'Check answer' }))
      await user.click(screen.getByRole('button', { name: 'Try again' }))
      await user.click(screen.getByRole('radio', { name: 'Right' }))
      await user.click(screen.getByRole('button', { name: 'Check answer' }))
      await user.click(screen.getByRole('button', { name: 'Next' }))
      // Skip problem 2.
      await user.click(screen.getByRole('button', { name: 'Next' }))
      await answer(user, 'Right')

      expect(summary()).toHaveTextContent('You got 1 of 3 right')
      expect(results()[0]).toMatch(/^✗ Missed/)
      expect(results()[1]).toMatch(/^– Not answered/)
    })

    it('goes back to a problem from the list', async () => {
      const { user } = renderPage('/practice?chapter=ch01')
      await answer(user, 'Right')
      await answer(user, 'Wrong')
      await answer(user, 'Right')

      await user.click(screen.getByRole('button', { name: 'Go to problem 2' }))
      expect(screen.getByText('Problem 2 of 3')).toBeInTheDocument()
      expect(screen.getByText('ch01 fixture question 2?')).toHaveFocus()

      // Finishing again keeps the earlier results.
      await user.click(screen.getByRole('button', { name: 'Next' }))
      await user.click(screen.getByRole('button', { name: 'Finish' }))
      expect(summary()).toHaveTextContent('You got 2 of 3 right')
    })

    it('retries only the missed problems', async () => {
      const { user, container } = renderPage('/practice?chapter=ch01')
      await answer(user, 'Wrong')
      await answer(user, 'Right')
      await answer(user, 'Wrong')

      await user.click(screen.getByRole('button', { name: 'Retry missed problems' }))
      expect(screen.getByText('Missed problems: Problem 1 of 2')).toBeInTheDocument()
      expect(screen.getByText('ch01 fixture question 1?')).toHaveFocus()
      await answer(user, 'Right')
      expect(screen.getByText('ch01 fixture question 3?')).toBeInTheDocument()
      await answer(user, 'Right')

      expect(summary()).toHaveTextContent('You got 2 of 2 right')
      expect(summary()).toHaveFocus()
      // Nothing left to retry.
      expect(screen.queryByRole('button', { name: 'Retry missed problems' })).toBeNull()
      await expectNoA11yViolations(container)
    })

    it('starts over with the full set', async () => {
      const { user } = renderPage('/practice?chapter=ch01')
      await answer(user, 'Wrong')
      await answer(user, 'Right')
      await answer(user, 'Right')
      await user.click(screen.getByRole('button', { name: 'Retry missed problems' }))
      await answer(user, 'Right')

      await user.click(screen.getByRole('button', { name: 'Start over' }))
      expect(screen.getByText('Problem 1 of 3')).toBeInTheDocument()
      expect(screen.getByText('ch01 fixture question 1?')).toHaveFocus()
      expect(screen.getByRole('radio', { name: 'Right' })).not.toBeChecked()
    })

    it('works for all chapters', async () => {
      const { user } = renderPage()
      await answer(user, 'Right')
      await answer(user, 'Right')
      await answer(user, 'Right')
      await answer(user, 'Wrong')

      expect(summary()).toHaveTextContent('You got 3 of 4 right')
      expect(results()[3]).toBe('✗ Missed: ch02 fixture question 1? Go to problem 4')
      await user.click(screen.getByRole('button', { name: 'Retry missed problems' }))
      expect(screen.getByText('Missed problems: Problem 1 of 1')).toBeInTheDocument()
      expect(screen.getByText('ch02 fixture question 1?')).toHaveFocus()
    })
  })
})
