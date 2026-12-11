// Story #178: mark flash cards "Got it" or "Still learning", and study only the
// cards still being learned. The content API is mocked with fixture cards.
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { routes } from '../src/routes'
import { STORAGE_KEY } from '../src/progress/store'
import { getProgressStore } from '../src/progress/useStudyProgress'
import { expectNoA11yViolations } from './a11y'

const fixtures = vi.hoisted(() => {
  const card = (n: number) => ({
    id: `ch05-fc-0${n}`,
    chapter: 'ch05',
    section: 'idempotency-keys',
    front: `Front ${n}`,
    back: `Back ${n}`,
  })
  return [
    {
      id: 'ch05',
      number: 5,
      title: 'Exactly Once',
      sections: [{ id: 'idempotency-keys', title: 'Idempotency keys' }],
      explanations: [],
      animations: [],
      problems: [],
      flashcards: [card(1), card(2), card(3)],
    },
  ]
})

vi.mock('../src/content/api', async (importOriginal) => {
  const real = await importOriginal<typeof import('../src/content/api')>()
  type Chapters = Parameters<typeof real.createContentApi>[0]
  return { ...real, ...real.createContentApi(fixtures as unknown as Chapters) }
})

beforeEach(() => {
  getProgressStore().reset()
  localStorage.clear()
})

function renderPage(path = '/flashcards?chapter=ch05') {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  const view = render(<RouterProvider router={router} />)
  return { router, user: userEvent.setup(), ...view }
}

const button = (name: string) => screen.getByRole('button', { name })
const toggle = () => screen.getByRole('checkbox', { name: "Only cards I'm still learning" })
/** The Layout's shared polite live region (#28). */
const sharedStatus = (container: HTMLElement) =>
  [...container.querySelectorAll('[role="status"]')].find((el) => !el.closest('main'))!

describe('Marking flash cards (#178)', () => {
  it('shows Got it and Still learning only after the card is flipped', async () => {
    const { user, container } = renderPage()
    expect(screen.queryByRole('button', { name: 'Got it' })).not.toBeInTheDocument()

    await user.click(button('Show answer'))
    expect(screen.getByRole('group', { name: 'How did you do?' })).toBeInTheDocument()
    expect(button('Got it')).toHaveClass('btn')
    expect(button('Still learning')).toHaveClass('btn')
    await expectNoA11yViolations(container)
  })

  it('saves the choice, moves to the next card and keeps focus in the deck', async () => {
    const { user } = renderPage()
    await user.click(button('Show answer'))
    await user.click(button('Got it'))

    expect(getProgressStore().get().flashcards['ch05-fc-01']?.status).toBe('got-it')
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!).flashcards['ch05-fc-01'].status).toBe(
      'got-it',
    )
    expect(screen.getByText('Card 2 of 3')).toBeInTheDocument()
    expect(screen.getByText('Front 2')).toBeInTheDocument()
    expect(button('Show answer')).toHaveFocus()
    expect(document.activeElement).not.toBe(document.body)
  })

  it('works with only a keyboard', async () => {
    const { user } = renderPage()
    button('Show answer').focus()
    await user.keyboard('{Enter}')
    await user.tab() // Next
    await user.tab() // Got it
    expect(button('Got it')).toHaveFocus()
    await user.tab()
    expect(button('Still learning')).toHaveFocus()
    await user.keyboard(' ')
    expect(getProgressStore().get().flashcards['ch05-fc-01']?.status).toBe('still-learning')
    expect(button('Show answer')).toHaveFocus()
  })

  it('announces the choice and the next card once, in the shared live region', async () => {
    const { user, container } = renderPage()
    await user.click(button('Show answer'))
    await user.click(button('Still learning'))
    await waitFor(() =>
      expect(sharedStatus(container)).toHaveTextContent(
        'Marked Still learning. Card 2 of 3. Question: Front 2',
      ),
    )
    // The deck has no live region of its own, so nothing is read twice.
    const main = container.querySelector('main')!
    expect(main.querySelector('[aria-live], [role="status"], [role="alert"]')).toBeNull()
  })

  it('stays on the last card after marking it', async () => {
    const { user, container } = renderPage()
    await user.click(button('Next'))
    await user.click(button('Next'))
    await user.click(button('Show answer'))
    await user.click(button('Got it'))
    expect(screen.getByText('Card 3 of 3')).toBeInTheDocument()
    expect(button('Got it')).toHaveFocus()
    await waitFor(() =>
      expect(sharedStatus(container)).toHaveTextContent('Marked Got it. That was the last card.'),
    )
  })

  it('shows how a card is marked in words, not only color', async () => {
    getProgressStore().markCard('ch05-fc-01', 'got-it')
    getProgressStore().markCard('ch05-fc-02', 'still-learning')
    const { user, container } = renderPage()
    expect(screen.getByText('Marked: Got it')).toBeInTheDocument()
    await user.click(button('Next'))
    expect(screen.getByText('Marked: Still learning')).toBeInTheDocument()
    await user.click(button('Next'))
    expect(screen.queryByText(/^Marked:/)).not.toBeInTheDocument()
    await expectNoA11yViolations(container)
  })
})

describe('Only cards I’m still learning (#178)', () => {
  it('is off by default and reads its state from the URL', () => {
    renderPage()
    expect(toggle()).not.toBeChecked()
  })

  it('hides cards marked Got it and keeps the filter in the URL', async () => {
    getProgressStore().markCard('ch05-fc-01', 'got-it')
    getProgressStore().markCard('ch05-fc-03', 'still-learning')
    const { user, router, container } = renderPage()
    expect(screen.getByText('Card 1 of 3')).toBeInTheDocument()

    await user.click(toggle())
    expect(router.state.location.search).toBe('?chapter=ch05&only=learning')
    expect(toggle()).toBeChecked()
    expect(screen.getByText('Card 1 of 2')).toBeInTheDocument()
    expect(screen.getByText('Front 2')).toBeInTheDocument()
    await waitFor(() =>
      expect(sharedStatus(container)).toHaveTextContent("Showing 2 cards you're still learning."),
    )
    await expectNoA11yViolations(container)

    await user.click(toggle())
    expect(router.state.location.search).toBe('?chapter=ch05')
    expect(screen.getByText('Card 1 of 3')).toBeInTheDocument()
  })

  it('opens filtered from a link, and keeps the filter when the chapter changes', async () => {
    getProgressStore().markCard('ch05-fc-02', 'got-it')
    const { user, router } = renderPage('/flashcards?chapter=ch05&only=learning')
    expect(toggle()).toBeChecked()
    expect(screen.getByText('Card 1 of 2')).toBeInTheDocument()

    await user.selectOptions(screen.getByRole('combobox', { name: 'Chapter' }), '')
    expect(router.state.location.search).toBe('?only=learning')
    expect(toggle()).toBeChecked()
  })

  it('keeps a card in the deck after it is marked Got it mid-study', async () => {
    const { user } = renderPage('/flashcards?chapter=ch05&only=learning')
    await user.click(button('Show answer'))
    await user.click(button('Got it'))
    expect(screen.getByText('Card 2 of 3')).toBeInTheDocument()
    await user.click(button('Previous'))
    expect(screen.getByText('Marked: Got it')).toBeInTheDocument()
  })

  it('says so when every card is marked Got it, and offers to show all', async () => {
    for (const n of [1, 2, 3]) getProgressStore().markCard(`ch05-fc-0${n}`, 'got-it')
    const { user, router, container } = renderPage('/flashcards?chapter=ch05&only=learning')
    expect(screen.getByText("You've marked every card here Got it. Nice work!")).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Show answer' })).not.toBeInTheDocument()
    await expectNoA11yViolations(container)

    await user.click(button('Show all cards'))
    expect(router.state.location.search).toBe('?chapter=ch05')
    expect(screen.getByText('Card 1 of 3')).toBeInTheDocument()
    expect(toggle()).toHaveFocus()
  })
})
