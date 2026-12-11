// Story #234: a problem or flash-card search result opens that exact problem or
// card, and focus lands on it so a screen reader reads it. The whole app is
// rendered (Layout moves focus on arrival), with fixture content.
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation, useRoutes } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import type { Chapter, ChapterId } from '../src/content/types'
import { routes } from '../src/routes'
import { expectNoA11yViolations } from './a11y'

function chapter(id: ChapterId, number: number, title: string): Chapter {
  const base = { chapter: id, section: 'fixture-section' }
  return {
    id,
    number,
    title,
    sections: [{ id: 'fixture-section', title: 'Fixture section' }],
    explanations: [],
    animations: [],
    problems: [1, 2, 3].map((n) => ({
      ...base,
      id: `${id}-pp-0${n}`,
      kind: 'multiple-choice' as const,
      prompt: n === 3 ? `Which ${id} answer is about walruses?` : `${id} plain question ${n}?`,
      choices: [
        { text: 'Right', correct: true, feedback: 'Yes.' },
        { text: 'Wrong', correct: false, feedback: 'No.' },
      ],
    })),
    flashcards: [1, 2, 3].map((n) => ({
      ...base,
      id: `${id}-fc-0${n}`,
      front: n === 2 ? `Define ${id} narwhal` : `${id} plain card ${n}`,
      back: `${id} back ${n}`,
    })),
  }
}

vi.mock('../src/content/api', async () => {
  const actual = await vi.importActual<typeof import('../src/content/api')>('../src/content/api')
  return {
    ...actual,
    ...actual.createContentApi([
      chapter('ch01', 1, 'Fixture One'),
      chapter('ch02', 2, 'Fixture Two'),
    ]),
  }
})

function App() {
  return useRoutes(routes)
}

function Location() {
  const { pathname, search } = useLocation()
  return <div data-testid="location">{pathname + search}</div>
}

function renderApp(path: string) {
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
const location = () => screen.getByTestId('location')

/** Focuses a search result's link and presses Enter, as a keyboard user would. */
async function openResult(user: ReturnType<typeof userEvent.setup>, name: string) {
  main().getByRole('link', { name }).focus()
  await user.keyboard('{Enter}')
}

describe('opening a search result at its item (#234)', () => {
  it('opens a problem result at that problem, with focus on its question', async () => {
    const { user, container } = renderApp('/search?q=walruses&ch=ch02')
    await openResult(user, 'Which ch02 answer is about walruses?')

    expect(location()).toHaveTextContent('/practice?chapter=ch02&item=ch02-pp-03')
    expect(main().getByText('Problem 3 of 3')).toBeInTheDocument()
    expect(main().getByText('Which ch02 answer is about walruses?')).toHaveFocus()
    await expectNoA11yViolations(container)
  })

  it('opens a flash-card result at that card, question up, with focus on the card', async () => {
    const { user, container } = renderApp('/search?q=narwhal&ch=ch01')
    await openResult(user, 'Define ch01 narwhal')

    expect(location()).toHaveTextContent('/flashcards?chapter=ch01&item=ch01-fc-02')
    const card = main().getByRole('group', { name: 'Flash card 2 of 3' })
    expect(card).toHaveFocus()
    expect(within(card).getByText('Question')).toBeInTheDocument()
    expect(within(card).getByText('Define ch01 narwhal')).toBeInTheDocument()
    await expectNoA11yViolations(container)
  })

  it('Previous still works from an opened problem', async () => {
    const { user } = renderApp('/practice?chapter=ch01&item=ch01-pp-02')
    await user.click(main().getByRole('button', { name: 'Previous' }))
    expect(main().getByText('Problem 1 of 3')).toBeInTheDocument()
  })

  it('Next still works from an opened card', async () => {
    const { user } = renderApp('/flashcards?chapter=ch01&item=ch01-fc-02')
    await user.click(main().getByRole('button', { name: 'Next' }))
    expect(main().getByText('Card 3 of 3')).toBeInTheDocument()
  })

  it('falls back to the first problem for an unknown item', () => {
    renderApp('/practice?chapter=ch01&item=ch09-pp-01')
    expect(main().getByText('Problem 1 of 3')).toBeInTheDocument()
    // Nothing is marked, so the Layout's usual focus rules apply.
    expect(document.querySelector('[data-arrival-focus]')).toBeNull()
  })

  it('falls back to the first card for an unknown item', () => {
    renderApp('/flashcards?chapter=ch01&item=ch09-fc-01')
    expect(main().getByText('Card 1 of 3')).toBeInTheDocument()
    expect(document.querySelector('[data-arrival-focus]')).toBeNull()
  })

  it('changing the chapter drops the item and starts at 1', async () => {
    const { user } = renderApp('/practice?chapter=ch01&item=ch01-pp-03')
    await user.selectOptions(main().getByRole('combobox', { name: 'Chapter' }), 'ch02')
    expect(location()).toHaveTextContent(/^\/practice\?chapter=ch02$/)
    expect(main().getByText('Problem 1 of 3')).toBeInTheDocument()
  })

  it('changing the flash-card chapter drops the item and starts at 1', async () => {
    const { user } = renderApp('/flashcards?chapter=ch01&item=ch01-fc-03')
    expect(main().getByText('Card 3 of 3')).toBeInTheDocument()
    await user.selectOptions(main().getByRole('combobox', { name: 'Chapter' }), 'ch02')
    expect(location()).toHaveTextContent(/^\/flashcards\?chapter=ch02$/)
    expect(main().getByText('Card 1 of 3')).toBeInTheDocument()
  })
})
