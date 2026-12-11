// Story #236: the chapter page's "Study this chapter" links show the student's
// saved progress, from the same chapterProgress() as Home. Progress is set
// through the real store (#177), reset before each test.
import { act, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import ChapterView from '../src/components/ChapterView'
import { getChapter } from '../src/content/api'
import { STORAGE_KEY } from '../src/progress/store'
import { getProgressStore } from '../src/progress/useStudyProgress'
import { expectNoA11yViolations } from './a11y'

const ch05 = getChapter('ch05')!
const problems = ch05.problems.length
const cards = ch05.flashcards.length

function renderChapter() {
  return render(
    <MemoryRouter>
      <ChapterView chapter={ch05} />
    </MemoryRouter>,
  )
}

function studyLinks() {
  return within(screen.getByRole('navigation', { name: 'Study this chapter' }))
}

beforeEach(() => {
  localStorage.removeItem(STORAGE_KEY)
  getProgressStore().reset()
})

describe('chapter page study links', () => {
  it('the chapter has practice problems and flash cards to count', () => {
    expect(problems).toBeGreaterThan(1)
    expect(cards).toBeGreaterThan(1)
  })

  it('shows totals only for a first-time visitor, with no "0 of" line', async () => {
    const { container } = renderChapter()
    const links = studyLinks()
    expect(links.getByRole('link', { name: `Practice problems (${problems})` })).toHaveAttribute(
      'href',
      '/practice?chapter=ch05',
    )
    expect(links.getByRole('link', { name: `Flash cards (${cards})` })).toHaveAttribute(
      'href',
      '/flashcards?chapter=ch05',
    )
    expect(screen.queryByText(/\b0 of\b/)).toBeNull()
    await expectNoA11yViolations(container)
  })

  it('shows some progress as "x of y" text', async () => {
    const store = getProgressStore()
    store.recordProblem(ch05.problems[0].id, true)
    store.recordProblem(ch05.problems[1].id, false)
    store.markCard(ch05.flashcards[0].id, 'got-it')
    store.markCard(ch05.flashcards[1].id, 'still-learning')

    const { container } = renderChapter()
    const links = studyLinks()
    expect(
      links.getByRole('link', { name: `Practice problems: 2 of ${problems} answered` }),
    ).toBeInTheDocument()
    expect(
      links.getByRole('link', { name: `Flash cards: 1 of ${cards} known` }),
    ).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })

  it('shows "0 of y known" once cards were marked, even if none is known yet', () => {
    getProgressStore().markCard(ch05.flashcards[0].id, 'still-learning')
    renderChapter()
    const links = studyLinks()
    expect(
      links.getByRole('link', { name: `Flash cards: 0 of ${cards} known` }),
    ).toBeInTheDocument()
    expect(links.getByRole('link', { name: `Practice problems (${problems})` })).toBeInTheDocument()
  })

  it('shows everything done when all problems are answered and all cards known', async () => {
    const store = getProgressStore()
    for (const p of ch05.problems) store.recordProblem(p.id, true)
    for (const c of ch05.flashcards) store.markCard(c.id, 'got-it')

    const { container } = renderChapter()
    const links = studyLinks()
    expect(
      links.getByRole('link', {
        name: `Practice problems: ${problems} of ${problems} answered`,
      }),
    ).toBeInTheDocument()
    expect(
      links.getByRole('link', { name: `Flash cards: ${cards} of ${cards} known` }),
    ).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })

  it('updates without a refresh when progress changes or is reset', () => {
    renderChapter()
    const links = studyLinks()
    const store = getProgressStore()

    act(() => store.recordProblem(ch05.problems[0].id, true))
    expect(
      links.getByRole('link', { name: `Practice problems: 1 of ${problems} answered` }),
    ).toBeInTheDocument()

    act(() => store.reset())
    expect(links.getByRole('link', { name: `Practice problems (${problems})` })).toBeInTheDocument()
  })

  it('picks up progress saved in another tab', () => {
    renderChapter()
    const links = studyLinks()

    // Another tab writes its copy to storage and the browser fires `storage`.
    const other = {
      version: 1,
      problems: {},
      flashcards: {
        [ch05.flashcards[0].id]: { status: 'got-it', updatedAt: '2026-12-01T00:00:00Z' },
      },
    }
    act(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(other))
      window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY }))
    })
    expect(
      links.getByRole('link', { name: `Flash cards: 1 of ${cards} known` }),
    ).toBeInTheDocument()
  })
})
