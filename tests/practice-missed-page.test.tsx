// Story #239: practice only the problems last answered wrong (`?only=missed`).
// api.ts is mocked with fixture chapters, so these tests never depend on real content.
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AnnouncerProvider } from '../src/components/Announcer'
import type { Chapter, ChapterId, PracticeProblem } from '../src/content/types'
import PracticePage from '../src/pages/PracticePage'
import { getProgressStore } from '../src/progress/useStudyProgress'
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
    chapter('ch02', 2, 'Fixture Two', 2),
  ])
})

function Location() {
  const { pathname, search } = useLocation()
  return <output data-testid="location">{pathname + search}</output>
}

function renderPage(path: string) {
  const user = userEvent.setup()
  const result = render(
    <AnnouncerProvider>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/practice" element={<PracticePage />} />
        </Routes>
        <Location />
      </MemoryRouter>
    </AnnouncerProvider>,
  )
  return { user, ...result }
}

const toggle = () => screen.getByRole('checkbox', { name: 'Only problems I got wrong' })
const select = () => screen.getByRole('combobox', { name: 'Chapter' })
const location = () => screen.getByTestId('location')
const question = (text: string) => screen.getByRole('group', { name: text })

beforeEach(() => {
  getProgressStore().reset()
  localStorage.clear()
})

describe('Only problems I got wrong (#239)', () => {
  it('is a labelled checkbox, off by default, with no a11y violations', async () => {
    const { container } = renderPage('/practice')
    expect(toggle()).not.toBeChecked()
    expect(toggle()).toHaveAccessibleDescription(
      'Shows problems whose last saved answer was wrong.',
    )
    expect(screen.getByText('Problem 1 of 5')).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })

  it('shows only problems whose last saved result is incorrect', async () => {
    const store = getProgressStore()
    store.recordProblem('ch01-pp-01', false)
    store.recordProblem('ch01-pp-02', true)
    store.recordProblem('ch02-pp-02', false)
    const { container } = renderPage('/practice?only=missed')
    expect(toggle()).toBeChecked()
    expect(screen.getByText(/Problem 1 of 2/)).toHaveTextContent('Missed problems: Problem 1 of 2')
    expect(question('ch01 fixture question 1?')).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })

  it('works with the chapter filter and keeps both in the URL', async () => {
    const store = getProgressStore()
    store.recordProblem('ch01-pp-03', false)
    store.recordProblem('ch02-pp-01', false)
    store.recordProblem('ch02-pp-02', false)
    const { user } = renderPage('/practice?chapter=ch01')

    await user.click(toggle())
    expect(location()).toHaveTextContent('/practice?chapter=ch01&only=missed')
    expect(question('ch01 fixture question 3?')).toBeInTheDocument()
    expect(await screen.findByText('Showing 1 problem you got wrong.')).toBeInTheDocument()

    await user.selectOptions(select(), 'ch02')
    expect(location()).toHaveTextContent('/practice?chapter=ch02&only=missed')
    expect(screen.getByText(/of 2/)).toHaveTextContent('Missed problems: Problem 1 of 2')
    expect(await screen.findByText('Showing 2 problems you got wrong.')).toBeInTheDocument()

    await user.click(toggle())
    expect(location()).toHaveTextContent(/^\/practice\?chapter=ch02$/)
    expect(await screen.findByText('Showing all 2 problems.')).toBeInTheDocument()
  })

  it('drops a problem answered correctly the next time the mode opens', async () => {
    getProgressStore().recordProblem('ch01-pp-02', false)
    const { user } = renderPage('/practice?chapter=ch01&only=missed')
    expect(question('ch01 fixture question 2?')).toBeInTheDocument()

    await user.click(screen.getByRole('radio', { name: 'Right' }))
    await user.click(screen.getByRole('button', { name: 'Check answer' }))
    // Still here for the rest of this round.
    expect(question('ch01 fixture question 2?')).toBeInTheDocument()
    expect(getProgressStore().get().problems['ch01-pp-02']?.result).toBe('correct')

    await user.click(toggle())
    await user.click(toggle())
    expect(
      screen.getByText(/You have no problems in 1\. Fixture One that you got wrong/),
    ).toBeInTheDocument()
  })

  it('says so in plain words when nothing matches, with a link to all problems', async () => {
    const { user, container } = renderPage('/practice?chapter=ch02&only=missed')
    expect(
      screen.getByText(/You have no problems in 2\. Fixture Two that you got wrong last time/),
    ).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Next' })).not.toBeInTheDocument()
    await expectNoA11yViolations(container)

    const link = screen.getByRole('link', { name: 'Practice all problems' })
    expect(link).toHaveAttribute('href', '/practice?chapter=ch02')
    await user.click(link)
    expect(location()).toHaveTextContent(/^\/practice\?chapter=ch02$/)
    expect(toggle()).not.toBeChecked()
    expect(toggle()).toHaveFocus()
    expect(screen.getByText('Problem 1 of 2')).toBeInTheDocument()
    expect(await screen.findByText('Showing all 2 problems.')).toBeInTheDocument()
  })

  it('without a chapter, the empty message links to every problem', () => {
    renderPage('/practice?only=missed')
    expect(
      screen.getByText(/You have no problems that you got wrong last time/),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Practice all problems' })).toHaveAttribute(
      'href',
      '/practice',
    )
  })

  it('keeps the usual message for a chapter with no problems at all', () => {
    renderPage('/practice?chapter=intro&only=missed')
    expect(screen.getByText(/Fixture Intro has no practice problems yet/)).toBeInTheDocument()
  })

  it('toggles with the keyboard', async () => {
    const { user } = renderPage('/practice?chapter=ch01')
    await user.tab()
    expect(select()).toHaveFocus()
    await user.tab()
    expect(toggle()).toHaveFocus()
    await user.keyboard(' ')
    expect(toggle()).toBeChecked()
    expect(location()).toHaveTextContent('/practice?chapter=ch01&only=missed')
  })
})
