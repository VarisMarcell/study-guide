// Story #52: the search results page at /search.
// api.ts is mocked with fixture chapters, so these tests never depend on real content.
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import type { Chapter, ChapterId } from '../src/content/types'
import SearchPage from '../src/pages/SearchPage'
import { snippet } from '../src/search/snippet'
import { expectNoA11yViolations } from './a11y'

function chapter(id: ChapterId, number: number, title: string, topic: string): Chapter {
  const base = { chapter: id, section: 'fixture-section' }
  return {
    id,
    number,
    title,
    sections: [{ id: 'fixture-section', title: 'Fixture section' }],
    explanations: [
      { ...base, id: `${id}-ex-01`, title: `${topic} explained`, body: `All about **${topic}**.` },
    ],
    animations: [],
    problems: [
      {
        ...base,
        id: `${id}-pp-01`,
        kind: 'multiple-choice',
        prompt: `Which statement about ${topic} is true?`,
        choices: [
          { text: 'This one', correct: true, feedback: 'Right.' },
          { text: 'That one', correct: false, feedback: 'Wrong.' },
        ],
      },
    ],
    flashcards: [{ ...base, id: `${id}-fc-01`, front: `Define ${topic}`, back: 'A definition.' }],
  }
}

vi.mock('../src/content/api', async () => {
  const actual = await vi.importActual<typeof import('../src/content/api')>('../src/content/api')
  return actual.createContentApi([
    chapter('intro', 0, 'Fixture Intro', 'velocity'),
    chapter('ch01', 1, 'Fixture One', 'idempotency'),
    chapter('ch02', 2, 'Fixture Two', 'replication'),
  ])
})

function Location() {
  const { pathname, search } = useLocation()
  return <output data-testid="location">{pathname + search}</output>
}

function GoTo({ to }: { to: string }) {
  const navigate = useNavigate()
  return (
    <button type="button" onClick={() => navigate(to)}>
      Go to {to}
    </button>
  )
}

function renderPage(path = '/search') {
  const user = userEvent.setup()
  const result = render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/search" element={<SearchPage />} />
        <Route path="*" element={<p>Somewhere else</p>} />
      </Routes>
      <Location />
      <GoTo to="/search?q=velocity" />
    </MemoryRouter>,
  )
  return { user, ...result }
}

const input = () =>
  screen.getByRole('searchbox', { name: 'Search explanations, problems and flash cards' })
const location = () => screen.getByTestId('location')
const resultList = () => screen.getByRole('list', { name: 'Results' })

describe('SearchPage', () => {
  it('has one h1, sets the title and asks you to type', async () => {
    const { container } = renderPage()
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(document.title).toBe('Search – CPTR-495 Study Guide')
    expect(input()).toHaveValue('')
    expect(screen.getByText('Type to search the study guide.')).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Results' })).not.toBeInTheDocument()
    await expectNoA11yViolations(container)
  })

  it('shows results as you type, and puts the query in the URL', async () => {
    const { user, container } = renderPage()
    await user.type(input(), 'idempotency')

    const items = within(await screen.findByRole('list', { name: 'Results' })).getAllByRole(
      'listitem',
    )
    expect(items).toHaveLength(3)
    expect(screen.getByText('3 results for “idempotency”')).toBeInTheDocument()
    expect(location()).toHaveTextContent('/search?q=idempotency')
    await expectNoA11yViolations(container)
  })

  it('shows title, snippet, type badge and chapter, and links to the content', () => {
    renderPage('/search?q=idempotency')
    const explanation = within(resultList())
      .getByRole('link', { name: 'idempotency explained' })
      .closest('li')!
    const item = within(explanation)
    expect(item.getByText('Explanation')).toBeInTheDocument()
    expect(item.getByText('1. Fixture One')).toBeInTheDocument()
    // Markdown is dropped from the snippet.
    expect(item.getByText('All about idempotency.')).toBeInTheDocument()
    expect(item.getByRole('link')).toHaveAttribute('href', '/chapter/ch01#ch01-fixture-section')

    const list = within(resultList())
    expect(list.getByText('Problem')).toBeInTheDocument()
    expect(list.getByText('Flash card')).toBeInTheDocument()
    expect(list.getByRole('link', { name: 'Define idempotency' })).toHaveAttribute(
      'href',
      '/flashcards?chapter=ch01',
    )
  })

  it('restores the results from the URL on load', () => {
    renderPage('/search?q=replication')
    expect(input()).toHaveValue('replication')
    expect(within(resultList()).getAllByRole('listitem')).toHaveLength(3)
  })

  it('says so when nothing matches', async () => {
    const { user } = renderPage()
    await user.type(input(), 'zzzzqqq')
    expect(await screen.findByText('No results for “zzzzqqq”.')).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Results' })).not.toBeInTheDocument()
  })

  it('shows the new query when the URL changes from outside', async () => {
    const { user } = renderPage('/search?q=replication')
    await user.click(screen.getByRole('button', { name: 'Go to /search?q=velocity' }))
    expect(input()).toHaveValue('velocity')
    expect(screen.getByText('3 results for “velocity”')).toBeInTheDocument()
  })

  it('searches right away on Enter', async () => {
    const { user } = renderPage()
    await user.type(input(), 'velocity{Enter}')
    expect(location()).toHaveTextContent('/search?q=velocity')
  })

  it('clearing the box removes the query from the URL', async () => {
    const { user } = renderPage('/search?q=velocity')
    await user.clear(input())
    expect(await screen.findByText('Type to search the study guide.')).toBeInTheDocument()
    expect(location()).toHaveTextContent(/^\/search$/)
  })
})

describe('snippet', () => {
  const long = `${'Lead in words. '.repeat(20)}The quorum needs three of five nodes. ${'Trailing words. '.repeat(20)}`

  it('keeps short text whole', () => {
    expect(snippet('Short **bold** text.')).toBe('Short bold text.')
  })

  it('shows text around the first matched term, cut at word boundaries', () => {
    const s = snippet(long, ['quorum'])
    expect(s).toMatch(/^…/)
    expect(s).toMatch(/…$/)
    expect(s).toContain('The quorum needs three of five nodes.')
    expect(s.length).toBeLessThanOrEqual(162)
  })

  it('starts at the beginning when no term is in the text', () => {
    expect(snippet(long, ['absent'])).toMatch(/^Lead in words\./)
  })
})
