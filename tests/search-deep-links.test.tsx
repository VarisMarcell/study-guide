// Story #234: a problem or flash-card search result opens that exact problem or
// card, not item 1 of its chapter, and focus lands on it.
// api.ts is mocked with fixture chapters, so these tests never depend on real content.
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Chapter, ChapterId, PracticeProblem } from '../src/content/types'
import { routes } from '../src/routes'
import { expectNoA11yViolations } from './a11y'

function problem(chapter: ChapterId, n: number, topic: string): PracticeProblem {
  return {
    id: `${chapter}-pp-0${n}`,
    chapter,
    section: 'only',
    kind: 'multiple-choice',
    prompt: `What is ${topic}?`,
    choices: [
      { text: 'Right', correct: true, feedback: 'Yes.' },
      { text: 'Wrong', correct: false, feedback: 'No.' },
    ],
  }
}

function chapter(id: ChapterId, number: number, title: string): Chapter {
  // Inside the function: vi.mock below is hoisted above any top-level const.
  const TOPICS = ['alpha', 'quorum', 'gamma']
  return {
    id,
    number,
    title,
    sections: [{ id: 'only', title: 'Only section' }],
    explanations: [],
    animations: [],
    problems: TOPICS.map((topic, i) => problem(id, i + 1, topic)),
    flashcards: TOPICS.map((topic, i) => ({
      id: `${id}-fc-0${i + 1}`,
      chapter: id,
      section: 'only',
      front: `Define ${topic}`,
      back: `The meaning of ${topic}.`,
    })),
  }
}

vi.mock('../src/content/api', async () => {
  const actual = await vi.importActual<typeof import('../src/content/api')>('../src/content/api')
  return {
    ...actual,
    ...actual.createContentApi([chapter('intro', 0, 'Fixture Intro'), chapter('ch05', 5, 'Five')]),
  }
})

beforeEach(() => localStorage.clear())

function renderApp(path: string) {
  const user = userEvent.setup()
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  const view = render(<RouterProvider router={router} />)
  return { user, router, ...view }
}

/** Opens /search?q=quorum and clicks the result of the given type in Chapter 5. */
async function openResult(type: 'Problem' | 'Flash card', name: string) {
  const app = renderApp('/search?q=quorum&ch=ch05')
  const results = within(screen.getByRole('list', { name: 'Results' }))
  const link = results.getByRole('link', { name })
  expect(link.closest('li')).toHaveTextContent(type)
  await app.user.click(link)
  return app
}

describe('a problem result', () => {
  it('opens the problem that matched and focuses its question', async () => {
    const { router, container } = await openResult('Problem', 'What is quorum?')

    expect(router.state.location.pathname).toBe('/practice')
    expect(router.state.location.hash).toBe('#ch05-pp-02')
    expect(await screen.findByText('Problem 2 of 3')).toBeInTheDocument()
    const question = screen.getByText('What is quorum?', { selector: 'legend, legend *' })
    await waitFor(() => expect(question.closest('legend')).toHaveFocus())
    await expectNoA11yViolations(container)
  })

  it('still steps with Previous and Next from there', async () => {
    const { user } = await openResult('Problem', 'What is quorum?')
    await user.click(await screen.findByRole('button', { name: /Previous/ }))
    expect(screen.getByText('Problem 1 of 3')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /Next/ }))
    await user.click(screen.getByRole('button', { name: /Next/ }))
    expect(screen.getByText('Problem 3 of 3')).toBeInTheDocument()
  })

  it('falls back to problem 1 and the page heading for an unknown id', async () => {
    const { router } = renderApp('/')
    await router.navigate('/practice?chapter=ch05#ch05-pp-99')
    expect(await screen.findByText('Problem 1 of 3')).toBeInTheDocument()
    await waitFor(() =>
      expect(screen.getByRole('heading', { level: 1, name: 'Practice problems' })).toHaveFocus(),
    )
  })

  it('drops the problem from the link when the chapter changes, and keeps focus on the select', async () => {
    const { user, router } = renderApp('/practice?chapter=ch05#ch05-pp-03')
    expect(await screen.findByText('Problem 3 of 3')).toBeInTheDocument()

    const select = screen.getByRole('combobox', { name: 'Chapter' })
    await user.selectOptions(select, 'intro')
    expect(router.state.location.search).toBe('?chapter=intro')
    expect(router.state.location.hash).toBe('')
    expect(screen.getByText('Problem 1 of 3')).toBeInTheDocument()
    expect(select).toHaveFocus()
  })
})

describe('a flash-card result', () => {
  it('opens the card that matched, question side up, and focuses it', async () => {
    const { router, container } = await openResult('Flash card', 'Define quorum')

    expect(router.state.location.pathname).toBe('/flashcards')
    expect(router.state.location.hash).toBe('#ch05-fc-02')
    const card = await screen.findByRole('group', { name: 'Flash card 2 of 3' })
    expect(card).toHaveTextContent('Question')
    expect(card).toHaveTextContent('Define quorum')
    await waitFor(() => expect(card).toHaveFocus())
    await expectNoA11yViolations(container)
  })

  it('still steps with Previous and Next from there', async () => {
    const { user } = await openResult('Flash card', 'Define quorum')
    await screen.findByRole('group', { name: 'Flash card 2 of 3' })
    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByRole('group', { name: 'Flash card 3 of 3' })).toHaveTextContent(
      'Define gamma',
    )
    await user.click(screen.getByRole('button', { name: 'Previous' }))
    await user.click(screen.getByRole('button', { name: 'Previous' }))
    expect(screen.getByRole('group', { name: 'Flash card 1 of 3' })).toHaveTextContent(
      'Define alpha',
    )
  })

  it('falls back to card 1 and the page heading for an unknown id', async () => {
    const { router } = renderApp('/')
    await router.navigate('/flashcards?chapter=ch05#nope')
    expect(await screen.findByRole('group', { name: 'Flash card 1 of 3' })).toBeInTheDocument()
    await waitFor(() =>
      expect(screen.getByRole('heading', { level: 1, name: 'Flash cards' })).toHaveFocus(),
    )
  })

  it('drops the card from the link when the chapter changes, and starts at card 1', async () => {
    const { user, router } = renderApp('/flashcards?chapter=ch05#ch05-fc-03')
    await screen.findByRole('group', { name: 'Flash card 3 of 3' })

    const select = screen.getByRole('combobox', { name: 'Chapter' })
    await user.selectOptions(select, 'intro')
    expect(router.state.location.hash).toBe('')
    expect(screen.getByRole('group', { name: 'Flash card 1 of 3' })).toHaveTextContent(
      'Define alpha',
    )
    expect(select).toHaveFocus()
  })
})
