// Story #55: search works with only a keyboard, with a screen reader and on a phone.
// The whole app is rendered (Layout, header search, live regions) at /search.
// api.ts is mocked with fixture chapters, so these tests never depend on real content.
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation, useRoutes } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import Highlight from '../src/components/Highlight'
import type { Chapter, ChapterId } from '../src/content/types'
import { routes } from '../src/routes'
import { expectNoA11yViolations } from './a11y'

function chapter(id: ChapterId, number: number, title: string, topic: string): Chapter {
  const base = { chapter: id, section: 'fixture-section' }
  return {
    id,
    number,
    title,
    sections: [{ id: 'fixture-section', title: 'Fixture section' }],
    explanations: [
      { ...base, id: `${id}-ex-01`, title: `${topic} explained`, body: `All about ${topic}.` },
    ],
    animations: [],
    problems: [],
    flashcards: [{ ...base, id: `${id}-fc-01`, front: `Define ${topic}`, back: 'A definition.' }],
  }
}

vi.mock('../src/content/api', async () => {
  const actual = await vi.importActual<typeof import('../src/content/api')>('../src/content/api')
  return {
    ...actual,
    ...actual.createContentApi([
      chapter('intro', 0, 'Fixture Intro', 'velocity'),
      chapter('ch03', 3, 'Fixture Three', 'quorum'),
      chapter('ch05', 5, 'Fixture Five', 'quorum'),
    ]),
  }
})

function App() {
  return useRoutes(routes)
}

function Location() {
  const { pathname, search } = useLocation()
  // A <div>, not <output>: <output> is a status role, and this test counts those.
  return <div data-testid="location">{pathname + search}</div>
}

function renderApp(path = '/search') {
  const user = userEvent.setup()
  const result = render(
    <MemoryRouter initialEntries={[path]}>
      <App />
      <Location />
    </MemoryRouter>,
  )
  return { user, ...result }
}

const main = () => within(screen.getByRole('main'))
const input = () =>
  main().getByRole('searchbox', { name: 'Search explanations, problems and flash cards' })
const filterToggle = () => main().getByRole('button', { name: /^Chapters:/ })
const box = (name: RegExp) => main().getByRole('checkbox', { name })
const status = () => screen.getByRole('status')
const location = () => screen.getByTestId('location')

describe('search accessibility (#55)', () => {
  it('tabs from the input to the chapter filter to the results', async () => {
    const { user } = renderApp('/search?q=quorum')
    input().focus()
    const order: Element[] = []
    for (let i = 0; i < 20; i++) {
      await user.tab()
      order.push(document.activeElement!)
    }
    const at = (el: Element) => order.indexOf(el)
    const firstResult = main().getAllByRole('link', { name: 'quorum explained' })[0]

    expect(at(filterToggle())).toBe(0)
    expect(at(box(/^All chapters/))).toBe(1)
    expect(at(box(/^3\. Fixture Three/))).toBeGreaterThan(at(box(/^All chapters/)))
    expect(at(firstResult)).toBeGreaterThan(at(box(/^5\. Fixture Five/)))
  })

  it('Escape clears the input and the results', async () => {
    const { user } = renderApp('/search?q=quorum&ch=ch03')
    await user.click(input())
    await user.keyboard('{Escape}')
    expect(input()).toHaveValue('')
    expect(input()).toHaveFocus()
    expect(location()).toHaveTextContent('/search?ch=ch03')
    expect(main().getByText('2 items in Chapter 3')).toBeInTheDocument()
  })

  it('announces result counts in the shared live region', async () => {
    const { user } = renderApp()
    // One polite live region for the whole app (#28), not a second one.
    expect(screen.getAllByRole('status')).toHaveLength(1)

    await user.type(input(), 'quorum')
    await waitFor(() => expect(status()).toHaveTextContent('4 results for “quorum”'))

    await user.click(box(/^3\. Fixture Three/))
    await user.click(box(/^5\. Fixture Five/))
    await waitFor(() =>
      expect(status()).toHaveTextContent('4 results for “quorum” in Chapters 3, 5'),
    )

    await user.click(box(/^5\. Fixture Five/))
    await waitFor(() => expect(status()).toHaveTextContent('2 results for “quorum” in Chapter 3'))
  })

  it('has no axe violations with results and the filter open', async () => {
    const { user, container } = renderApp('/search?q=quorum')
    await user.click(filterToggle())
    expect(filterToggle()).toHaveAttribute('aria-expanded', 'true')
    await user.click(box(/^3\. Fixture Three/))
    expect(filterToggle()).toHaveAccessibleName('Chapters: 1 selected')
    expect(main().getAllByRole('listitem').length).toBeGreaterThan(0)
    await expectNoA11yViolations(container)
  })

  it('Escape closes the Chapters panel and returns focus to its button (#212)', async () => {
    const { user } = renderApp('/search?q=quorum')
    await user.click(filterToggle())
    await user.click(box(/^3\. Fixture Three/))
    expect(box(/^3\. Fixture Three/)).toHaveFocus()

    await user.keyboard('{Escape}')
    expect(filterToggle()).toHaveAttribute('aria-expanded', 'false')
    expect(filterToggle()).toHaveFocus()
    // Escape here doesn't touch the query or the chapters.
    expect(location()).toHaveTextContent('/search?q=quorum&ch=ch03')
  })

  it('opens a flash-card result at that card with the keyboard (#212)', async () => {
    const { user } = renderApp('/search?q=quorum&ch=ch05')
    main().getByRole('link', { name: 'Define quorum' }).focus()
    await user.keyboard('{Enter}')
    expect(location()).toHaveTextContent('/flashcards?chapter=ch05&card=ch05-fc-01')
  })

  it('highlights matched words with <mark>', () => {
    renderApp('/search?q=quor')
    const link = main().getAllByRole('link', { name: 'quorum explained' })[0]
    expect(link.querySelector('mark')).toHaveTextContent('quorum')
  })
})

describe('Highlight', () => {
  it('marks words that start with a term, ignoring case', () => {
    const { container } = render(
      <p>
        <Highlight text="Quorum reads need a quorum, not a quota." terms={['quorum']} />
      </p>,
    )
    expect([...container.querySelectorAll('mark')].map((m) => m.textContent)).toEqual([
      'Quorum',
      'quorum',
    ])
    expect(container).toHaveTextContent('Quorum reads need a quorum, not a quota.')
  })

  it('leaves text alone without terms', () => {
    const { container } = render(<Highlight text="a (b) c++" terms={['']} />)
    expect(container.querySelector('mark')).toBeNull()
    expect(container).toHaveTextContent('a (b) c++')
  })

  it('treats terms as plain text, not regular expressions', () => {
    // Unescaped, "a.c" would match "abc".
    const { container } = render(<Highlight text="abc and a.c" terms={['a.c']} />)
    expect([...container.querySelectorAll('mark')].map((m) => m.textContent)).toEqual(['a.c'])
  })
})

describe('search on phones (CSS)', () => {
  const css = readFileSync(
    join(dirname(fileURLToPath(import.meta.url)), '../src/pages/SearchPage.css'),
    'utf8',
  ).replace(/\/\*[\s\S]*?\*\//g, '')

  it('makes checkboxes at least 24×24 px and labels 44px tall', () => {
    const checkbox = /\.search-filter input\s*\{([^}]*)\}/.exec(css)?.[1] ?? ''
    expect(checkbox).toMatch(/width:\s*1\.5rem/)
    expect(checkbox).toMatch(/height:\s*1\.5rem/)
    expect(/\.search-filter label\s*\{([^}]*)\}/.exec(css)?.[1]).toMatch(/min-height:\s*44px/)
  })

  it('collapses the chapter filter behind its button on phones only', () => {
    const phones = /@media\s*\(\s*max-width:\s*47\.99rem\s*\)\s*\{([\s\S]*?)\n\}/.exec(css)?.[1]
    expect(phones).toMatch(/\.search-filter__fields\s*\{[^}]*display:\s*none/)
    expect(css).toMatch(
      /@media\s*\(\s*min-width:\s*48rem\s*\)\s*\{\s*\.search-filter__toggle\s*\{\s*display:\s*none/,
    )
  })
})
