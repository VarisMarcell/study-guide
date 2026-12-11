// Story #186: the Not found page, the shared EmptyState message and the
// animation loading placeholder.
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import AnimationSlot, { DEFAULT_ASPECT_RATIO } from '../src/components/AnimationSlot'
import { chapterHeading } from '../src/components/chapterLabel'
import EmptyState from '../src/components/EmptyState'
import { suggestChapter } from '../src/components/suggestChapter'
import { getChapters } from '../src/content/api'
import type { AnimationEntry, Chapter } from '../src/content/types'
import NotFoundPage from '../src/pages/NotFoundPage'
import { expectNoA11yViolations } from './a11y'

function inRouter(ui: React.ReactNode) {
  return render(<MemoryRouter>{ui}</MemoryRouter>)
}

/** A chapter shaped like the real ones, with `n` items of each kind asked for. */
function chapter(
  id: Chapter['id'],
  number: number,
  counts: { explanations?: number; problems?: number; flashcards?: number } = {},
): Chapter {
  const many = (n = 0) => Array.from({ length: n }, () => ({}))
  return {
    id,
    number,
    title: `Title ${number}`,
    sections: [],
    explanations: many(counts.explanations),
    animations: [],
    problems: many(counts.problems),
    flashcards: many(counts.flashcards),
  } as unknown as Chapter
}

const fixtures = [
  chapter('intro', 0),
  chapter('ch01', 1, { problems: 2 }),
  chapter('ch02', 2, { explanations: 1, flashcards: 3 }),
  chapter('ch03', 3, { explanations: 4, problems: 1, flashcards: 1 }),
]

describe('NotFoundPage', () => {
  it('explains what happened and links to Home, Search and every chapter', async () => {
    const { container } = inRouter(<NotFoundPage />)

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Page not found')
    expect(screen.getByText(/no page at this address/)).toBeInTheDocument()

    expect(screen.getByRole('link', { name: 'Go to the home page' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: 'Search the study guide' })).toHaveAttribute(
      'href',
      '/search',
    )

    const chapters = getChapters()
    const list = screen.getByRole('heading', { level: 2, name: 'Chapters' })
      .nextElementSibling as HTMLElement
    const links = within(list).getAllByRole('link')
    expect(links).toHaveLength(chapters.length)
    chapters.forEach((c, i) => {
      expect(links[i]).toHaveTextContent(chapterHeading(c))
      expect(links[i]).toHaveAttribute('href', `/chapter/${c.id}`)
    })

    await expectNoA11yViolations(container)
  })
})

describe('suggestChapter', () => {
  it('picks the first chapter in book order with that kind of content', () => {
    expect(suggestChapter('chapter', undefined, fixtures)?.id).toBe('ch02')
    expect(suggestChapter('practice', undefined, fixtures)?.id).toBe('ch01')
    expect(suggestChapter('flashcards', undefined, fixtures)?.id).toBe('ch02')
  })

  it('never suggests the chapter the student is already on', () => {
    expect(suggestChapter('practice', 'ch01', fixtures)?.id).toBe('ch03')
  })

  it('suggests nothing when no other chapter has that content', () => {
    expect(suggestChapter('practice', undefined, [fixtures[0], fixtures[2]])).toBeUndefined()
  })
})

describe('EmptyState', () => {
  it('shows the message and links to a chapter that has content', async () => {
    const { container } = inRouter(
      <EmptyState suggest="flashcards" chapterId="intro" chapters={fixtures}>
        Coming soon: no cards yet.
      </EmptyState>,
    )
    expect(screen.getByText('Coming soon: no cards yet.')).toBeInTheDocument()
    const link = screen.getByRole('link', { name: 'Chapter 2: Title 2' })
    expect(link).toHaveAttribute('href', '/flashcards?chapter=ch02')
    expect(link.parentElement).toHaveTextContent('which has flash cards ready.')
    await expectNoA11yViolations(container)
  })

  it('links each kind to the right page', () => {
    const { rerender } = inRouter(
      <EmptyState suggest="chapter" chapters={fixtures}>
        Empty
      </EmptyState>,
    )
    expect(screen.getByRole('link')).toHaveAttribute('href', '/chapter/ch02')
    rerender(
      <MemoryRouter>
        <EmptyState suggest="practice" chapters={fixtures}>
          Empty
        </EmptyState>
      </MemoryRouter>,
    )
    expect(screen.getByRole('link')).toHaveAttribute('href', '/practice?chapter=ch01')
  })

  it('shows only the message when nothing can be suggested', async () => {
    const { container } = inRouter(
      <EmptyState suggest="practice" chapters={[fixtures[0]]}>
        Coming soon.
      </EmptyState>,
    )
    expect(screen.getByText('Coming soon.')).toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
    expect(screen.queryByText(/Try/)).not.toBeInTheDocument()
    await expectNoA11yViolations(container)
  })
})

describe('AnimationSlot placeholder', () => {
  const entry = (overrides: Partial<AnimationEntry> = {}): AnimationEntry => ({
    id: 'ch05-an-99',
    chapter: 'ch05',
    section: 'outbox',
    title: 'The outbox relay',
    description: 'A row is written to the outbox, then a relay publishes it.',
    load: () => new Promise(() => {}),
    ...overrides,
  })

  it('holds the animation’s space while it loads', async () => {
    const { container } = render(<AnimationSlot entry={entry()} />)

    expect(screen.getByText('Loading animation…')).toBeInTheDocument()
    expect(screen.getByText('The outbox relay')).toBeInTheDocument()
    expect(screen.getByText(/relay publishes it/)).toBeInTheDocument()

    const stage = container.querySelector<HTMLElement>('.animation-placeholder__stage')
    expect(stage?.style.aspectRatio).toBe(DEFAULT_ASPECT_RATIO)
    // A row the height of AnimationFrame's Play/Pause button.
    expect(container.querySelector('.animation-placeholder__controls')).toBeInTheDocument()

    await expectNoA11yViolations(container)
  })

  it('uses the entry’s own aspect ratio when it gives one', () => {
    const { container } = render(<AnimationSlot entry={entry({ aspectRatio: '400 / 130' })} />)
    const stage = container.querySelector<HTMLElement>('.animation-placeholder__stage')
    expect(stage?.style.aspectRatio).toBe('400 / 130')
  })

  it('says so, and keeps the description, if the animation fails to load', async () => {
    // React logs the caught error; keep the test output clean.
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {})
    const { container } = render(
      <AnimationSlot entry={entry({ load: () => Promise.reject(new Error('offline')) })} />,
    )
    expect(await screen.findByText(/This animation couldn't load/)).toBeInTheDocument()
    expect(screen.getByText(/relay publishes it/)).toBeInTheDocument()
    await expectNoA11yViolations(container)
    quiet.mockRestore()
  })
})
