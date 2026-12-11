// Story #177: practice results are saved on this device, and students can
// reset them. api.ts is mocked with fixture problems.
import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AnnouncerProvider } from '../src/components/Announcer'
import type { Chapter, PracticeProblem } from '../src/content/types'
import PracticePage from '../src/pages/PracticePage'
import ResetProgress from '../src/progress/ResetProgress'
import { STORAGE_KEY } from '../src/progress/store'
import { getProgressStore, useStudyProgress } from '../src/progress/useStudyProgress'
import { expectNoA11yViolations } from './a11y'

function problem(n: number): PracticeProblem {
  return {
    id: `ch01-pp-0${n}`,
    chapter: 'ch01',
    section: 'fixture-section',
    kind: 'multiple-choice',
    prompt: `Fixture question ${n}?`,
    choices: [
      { text: 'Right', correct: true, feedback: 'Right fixture feedback.' },
      { text: 'Wrong', correct: false, feedback: 'Wrong fixture feedback.' },
    ],
  }
}

vi.mock('../src/content/api', async () => {
  const actual = await vi.importActual<typeof import('../src/content/api')>('../src/content/api')
  const chapter: Chapter = {
    id: 'ch01',
    number: 1,
    title: 'Fixture One',
    sections: [{ id: 'fixture-section', title: 'Fixture section' }],
    explanations: [],
    animations: [],
    problems: [problem(1), problem(2)],
    flashcards: [],
  }
  return actual.createContentApi([chapter])
})

function saved() {
  const raw = localStorage.getItem(STORAGE_KEY)
  return raw === null ? null : JSON.parse(raw)
}

beforeEach(() => {
  getProgressStore().reset()
  localStorage.clear()
})

describe('practice page saves progress', () => {
  function renderPractice() {
    const user = userEvent.setup()
    render(
      <MemoryRouter initialEntries={['/practice?chapter=ch01']}>
        <AnnouncerProvider>
          <PracticePage />
        </AnnouncerProvider>
      </MemoryRouter>,
    )
    return user
  }

  it('records each checked answer and keeps the latest result', async () => {
    const user = renderPractice()
    expect(screen.getByText(/Nothing is saved yet/)).toBeInTheDocument()

    await user.click(screen.getByRole('radio', { name: 'Wrong' }))
    await user.click(screen.getByRole('button', { name: 'Check answer' }))
    expect(saved().problems['ch01-pp-01'].result).toBe('incorrect')
    expect(screen.getByText(/1 problem answered/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Try again' }))
    await user.click(screen.getByRole('radio', { name: 'Right' }))
    await user.click(screen.getByRole('button', { name: 'Check answer' }))
    expect(saved().problems['ch01-pp-01'].result).toBe('correct')

    await user.click(screen.getByRole('button', { name: 'Next' }))
    await user.click(screen.getByRole('radio', { name: 'Right' }))
    await user.click(screen.getByRole('button', { name: 'Check answer' }))
    expect(Object.keys(saved().problems)).toEqual(['ch01-pp-01', 'ch01-pp-02'])
    expect(screen.getByText(/2 problems answered/)).toBeInTheDocument()
  })

  it('does not record anything when no answer was chosen', async () => {
    const user = renderPractice()
    await user.click(screen.getByRole('button', { name: 'Check answer' }))
    expect(saved()).toBeNull()
  })
})

describe('ResetProgress', () => {
  function renderReset() {
    const user = userEvent.setup()
    const result = render(
      <AnnouncerProvider>
        <ResetProgress />
      </AnnouncerProvider>,
    )
    return { user, ...result }
  }

  it('says what is saved, with no a11y violations', async () => {
    getProgressStore().recordProblem('ch01-pp-01', true)
    getProgressStore().markCard('ch01-fc-01', 'got-it')
    const { container, user } = renderReset()
    expect(screen.getByRole('heading', { level: 2, name: 'Your saved progress' })).toBeVisible()
    expect(screen.getByText(/1 problem answered, 1 flash card marked\./)).toBeInTheDocument()
    await expectNoA11yViolations(container)

    await user.click(screen.getByRole('button', { name: 'Reset my progress' }))
    await expectNoA11yViolations(container)
  })

  it('asks before resetting, then clears progress and announces it', async () => {
    getProgressStore().recordProblem('ch01-pp-01', true)
    const { user } = renderReset()

    await user.click(screen.getByRole('button', { name: 'Reset my progress' }))
    expect(screen.getByText('Delete all saved progress on this device?')).toBeInTheDocument()
    // Opening the confirm step puts focus on the safe choice.
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus()
    expect(saved()).not.toBeNull()

    await user.click(screen.getByRole('button', { name: 'Yes, reset my progress' }))
    expect(saved()).toBeNull()
    expect(getProgressStore().get().problems).toEqual({})
    expect(screen.getByText(/Nothing is saved yet/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reset my progress' })).toHaveFocus()
    expect(await screen.findByText('Your saved progress was reset.')).toBeInTheDocument()
  })

  it('Cancel keeps progress and returns focus', async () => {
    getProgressStore().recordProblem('ch01-pp-01', true)
    const { user } = renderReset()
    await user.click(screen.getByRole('button', { name: 'Reset my progress' }))
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(saved().problems['ch01-pp-01'].result).toBe('correct')
    expect(screen.getByRole('button', { name: 'Reset my progress' })).toHaveFocus()
  })

  it('works with only a keyboard', async () => {
    getProgressStore().recordProblem('ch01-pp-01', true)
    const { user } = renderReset()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Reset my progress' })).toHaveFocus()
    await user.keyboard('{Enter}')
    await user.keyboard('{Shift>}{Tab}{/Shift}')
    expect(screen.getByRole('button', { name: 'Yes, reset my progress' })).toHaveFocus()
    await user.keyboard(' ')
    expect(saved()).toBeNull()
  })
})

describe('useStudyProgress', () => {
  function Count() {
    const { progress } = useStudyProgress()
    return <p>{Object.keys(progress.problems).length} answered</p>
  }

  it('updates every component when progress changes, including from another tab', () => {
    render(
      <>
        <Count />
        <Count />
      </>,
    )
    expect(screen.getAllByText('0 answered')).toHaveLength(2)

    act(() => getProgressStore().recordProblem('ch01-pp-01', true))
    expect(screen.getAllByText('1 answered')).toHaveLength(2)

    // Another tab saves two answers; this tab hears a storage event.
    const other = {
      version: 1,
      problems: {
        a: { result: 'correct', answeredAt: '2026-12-10T00:00:00.000Z' },
        b: { result: 'incorrect', answeredAt: '2026-12-10T00:00:00.000Z' },
      },
      flashcards: {},
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(other))
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY }))
    })
    expect(screen.getAllByText('2 answered')).toHaveLength(2)
  })
})
