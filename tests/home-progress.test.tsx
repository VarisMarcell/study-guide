// Story #181: Home shows the student's own progress and where to continue.
// Progress is set through the real store (#177), reset before each test.
import { render, screen, within } from '@testing-library/react'
import { createMemoryRouter, MemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { getChapter } from '../src/content/api'
import type { Chapter } from '../src/content/types'
import { ChapterCard } from '../src/pages/HomePage'
import { STORAGE_KEY, emptyProgress } from '../src/progress/store'
import { chapterProgress, lastStudied } from '../src/progress/summary'
import { getProgressStore } from '../src/progress/useStudyProgress'
import { routes } from '../src/routes'
import { expectNoA11yViolations } from './a11y'

function renderHome() {
  const router = createMemoryRouter(routes, { initialEntries: ['/'] })
  return render(<RouterProvider router={router} />)
}

function card(name: string) {
  return screen.getByRole('heading', { level: 2, name }).closest('li')!
}

const ch01 = getChapter('ch01')!
const ch05 = getChapter('ch05')!

beforeEach(() => {
  localStorage.removeItem(STORAGE_KEY)
  getProgressStore().reset()
})

describe('Home for a first-time visitor', () => {
  it('offers "Start with the Introduction"', async () => {
    const { container } = renderHome()
    expect(screen.getByRole('link', { name: 'Start with the Introduction' })).toHaveAttribute(
      'href',
      '/chapter/intro',
    )
    expect(screen.queryByRole('link', { name: /Continue studying/ })).toBeNull()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    await expectNoA11yViolations(container)
  })

  it('shows zero progress as text on each chapter with content', () => {
    renderHome()
    expect(
      within(card('1. The Price of Speed')).getByText(
        `0 of ${ch01.problems.length} problems answered · 0 of ${ch01.flashcards.length} cards known`,
      ),
    ).toBeInTheDocument()
  })
})

describe('Home for a returning student', () => {
  it('counts answered problems and known cards for each chapter', async () => {
    const store = getProgressStore()
    store.recordProblem(ch05.problems[0].id, true, new Date('2026-12-01T10:00:00Z'))
    store.recordProblem(ch05.problems[1].id, false, new Date('2026-12-01T10:01:00Z'))
    store.markCard(ch05.flashcards[0].id, 'got-it', new Date('2026-12-01T10:02:00Z'))
    store.markCard(ch05.flashcards[1].id, 'still-learning', new Date('2026-12-01T10:03:00Z'))

    const { container } = renderHome()
    expect(
      within(card('5. Exactly Once')).getByText(
        `2 of ${ch05.problems.length} problems answered · 1 of ${ch05.flashcards.length} cards known`,
      ),
    ).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })

  it('links "Continue studying" to the most recent chapter and activity', () => {
    const store = getProgressStore()
    store.recordProblem(ch05.problems[0].id, true, new Date('2026-12-01T10:00:00Z'))
    store.markCard(ch01.flashcards[0].id, 'got-it', new Date('2026-12-02T09:00:00Z'))

    renderHome()
    const link = screen.getByRole('link', { name: /Continue studying/ })
    expect(link).toHaveAccessibleName(
      'Continue studying Flash cards: Chapter 1: The Price of Speed',
    )
    expect(link).toHaveAttribute('href', '/flashcards?chapter=ch01')
    expect(screen.queryByRole('link', { name: 'Start with the Introduction' })).toBeNull()
  })
})

describe('progress summary helpers', () => {
  const fixture: Chapter = {
    id: 'ch03',
    number: 3,
    title: 'Fixture',
    sections: [{ id: 's', title: 'S' }],
    explanations: [],
    animations: [],
    problems: [],
    flashcards: [],
  }

  it('says "Coming soon" for a chapter with no content, not zeros', async () => {
    const { container } = render(
      <MemoryRouter>
        <ul>
          <ChapterCard chapter={fixture} progress={emptyProgress()} />
        </ul>
      </MemoryRouter>,
    )
    expect(screen.getByText('Coming soon')).toBeInTheDocument()
    expect(screen.queryByText(/of 0/)).toBeNull()
    expect(screen.queryByRole('link', { name: 'Practice' })).toBeNull()
    expect(screen.queryByRole('link', { name: 'Flash cards' })).toBeNull()
    await expectNoA11yViolations(container)
  })

  it('ignores saved progress for items a chapter no longer has', () => {
    const progress = {
      ...emptyProgress(),
      problems: {
        'ch03-pp-99': { result: 'correct' as const, answeredAt: '2026-12-01T00:00:00Z' },
      },
    }
    expect(chapterProgress(fixture, progress).problemsAnswered).toBe(0)
  })

  it('returns null for no progress and skips ids from unknown chapters', () => {
    expect(lastStudied(emptyProgress())).toBeNull()
    const progress = {
      ...emptyProgress(),
      problems: { 'zz-pp-01': { result: 'correct' as const, answeredAt: '2026-12-09T00:00:00Z' } },
      flashcards: {
        'ch02-fc-01': { status: 'got-it' as const, updatedAt: '2026-12-01T00:00:00Z' },
      },
    }
    expect(lastStudied(progress)).toEqual({ chapter: 'ch02', activity: 'flashcards' })
  })
})
