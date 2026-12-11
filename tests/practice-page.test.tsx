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
    expect(next).toBeDisabled()
    // The disabled button can't keep focus; the question has it instead.
    expect(screen.getByText('ch01 fixture question 3?')).toHaveFocus()

    await user.click(previous)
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
})
