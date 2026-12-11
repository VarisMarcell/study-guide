// Story #238: "What's next" after a chapter's practice problems or flash cards.
// Runs the real routes, with the content API mocked so real chapters can't
// change these tests.
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import type { Chapter, ChapterId } from '../src/content/types'
import { routes } from '../src/routes'
import { expectNoA11yViolations } from './a11y'

/** A chapter with one problem and two flash cards. */
function chapter(id: ChapterId, number: number, title: string): Chapter {
  const tags = { chapter: id, section: 'fixture-section' }
  return {
    id,
    number,
    title,
    sections: [{ id: 'fixture-section', title: 'Fixture section' }],
    explanations: [],
    animations: [],
    problems: [
      {
        ...tags,
        id: `${id}-pp-01`,
        kind: 'multiple-choice',
        prompt: `${id} question?`,
        choices: [
          { text: 'Right', correct: true, feedback: 'Right feedback.' },
          { text: 'Wrong', correct: false, feedback: 'Wrong feedback.' },
        ],
      },
    ],
    flashcards: [1, 2].map((n) => ({
      ...tags,
      id: `${id}-fc-0${n}`,
      front: `${id} front ${n}`,
      back: `${id} back ${n}`,
    })),
  }
}

vi.mock('../src/content/api', async (importOriginal) => {
  const real = await importOriginal<typeof import('../src/content/api')>()
  return {
    ...real,
    ...real.createContentApi([
      chapter('intro', 0, 'Introduction'),
      chapter('ch05', 5, 'Exactly Once'),
      chapter('ch06', 6, 'Three of Five'),
      chapter('ch11', 11, 'Last Chapter'),
    ]),
  }
})

function renderPage(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  const view = render(<RouterProvider router={router} />)
  return { router, user: userEvent.setup(), ...view }
}

type User = ReturnType<typeof userEvent.setup>

const whatsNext = () => screen.queryByRole('navigation', { name: "What's next" })
const button = (name: string) => screen.getByRole('button', { name })
const url = (router: ReturnType<typeof createMemoryRouter>) =>
  router.state.location.pathname + router.state.location.search

/** The "What's next" links as [name, where it goes]. */
const links = () =>
  within(whatsNext()!)
    .getAllByRole('link')
    .map((link) => [link.textContent, link.getAttribute('href')])

async function finishPractice(user: User) {
  while (!screen.queryByRole('button', { name: 'Finish' })) await user.click(button('Next'))
  await user.click(button('Finish'))
}

async function goToLastCard(user: User) {
  while (button('Next').getAttribute('aria-disabled') !== 'true') await user.click(button('Next'))
}

describe("What's next after practice (#238)", () => {
  it("offers a middle chapter's flash cards and the next chapter's practice", async () => {
    const { user, container } = renderPage('/practice?chapter=ch05')
    expect(whatsNext()).not.toBeInTheDocument()

    await finishPractice(user)
    expect(links()).toEqual([
      ['Flash cards for Ch 5: Exactly Once', '/flashcards?chapter=ch05'],
      ['Practice Ch 6: Three of Five', '/practice?chapter=ch06'],
    ])
    await expectNoA11yViolations(container)
  })

  it('names the Introduction without a chapter number', async () => {
    const { user } = renderPage('/practice?chapter=intro')
    await finishPractice(user)
    expect(links()[0]).toEqual(['Flash cards for Introduction', '/flashcards?chapter=intro'])
  })

  it('offers Home, and no next chapter, after the last chapter', async () => {
    const { user, container } = renderPage('/practice?chapter=ch11')
    await finishPractice(user)
    expect(links()).toEqual([
      ['Flash cards for Ch 11: Last Chapter', '/flashcards?chapter=ch11'],
      ['Back to the Home page', '/'],
    ])
    await expectNoA11yViolations(container)
  })

  it('shows nothing for all chapters', async () => {
    const { user, container } = renderPage('/practice')
    await finishPractice(user)
    expect(screen.getByRole('heading', { name: 'You got 0 of 4 right' })).toBeInTheDocument()
    expect(whatsNext()).not.toBeInTheDocument()
    await expectNoA11yViolations(container)
  })

  it('opens the next chapter at problem 1 and moves focus to the heading', async () => {
    const { router, user } = renderPage('/practice?chapter=ch05')
    const heading = () => screen.getByRole('heading', { level: 1, name: 'Practice problems' })

    await finishPractice(user)
    await user.click(screen.getByRole('link', { name: 'Practice Ch 6: Three of Five' }))
    expect(url(router)).toBe('/practice?chapter=ch06')
    expect(screen.getByRole('group', { name: 'ch06 question?' })).toBeInTheDocument()
    expect(heading()).toHaveFocus()

    // The second link in a row moves focus too, though only the query changes.
    await finishPractice(user)
    await user.click(screen.getByRole('link', { name: 'Practice Ch 11: Last Chapter' }))
    expect(url(router)).toBe('/practice?chapter=ch11')
    expect(heading()).toHaveFocus()
  })
})

describe("What's next after flash cards (#238)", () => {
  it("offers a middle chapter's practice and the next chapter's flash cards", async () => {
    const { user, container } = renderPage('/flashcards?chapter=ch05')
    expect(whatsNext()).not.toBeInTheDocument() // Not until the last card.

    await goToLastCard(user)
    expect(links()).toEqual([
      ['Practice Ch 5: Exactly Once', '/practice?chapter=ch05'],
      ['Flash cards for Ch 6: Three of Five', '/flashcards?chapter=ch06'],
    ])
    await expectNoA11yViolations(container)

    await user.click(button('Previous'))
    expect(whatsNext()).not.toBeInTheDocument()
  })

  it('offers Home, and no next chapter, after the last chapter', async () => {
    const { user, container } = renderPage('/flashcards?chapter=ch11')
    await goToLastCard(user)
    expect(links()).toEqual([
      ['Practice Ch 11: Last Chapter', '/practice?chapter=ch11'],
      ['Back to the Home page', '/'],
    ])
    await expectNoA11yViolations(container)
  })

  it('shows nothing for all chapters', async () => {
    const { user, container } = renderPage('/flashcards')
    await goToLastCard(user)
    expect(screen.getByText('Card 8 of 8')).toBeInTheDocument()
    expect(whatsNext()).not.toBeInTheDocument()
    await expectNoA11yViolations(container)
  })

  it('opens the next chapter at card 1 and moves focus to the heading, by keyboard', async () => {
    const { router, user } = renderPage('/flashcards?chapter=ch05')
    const heading = () => screen.getByRole('heading', { level: 1, name: 'Flash cards' })

    await goToLastCard(user)
    await user.tab() // From the deck's Next button.
    await user.tab()
    expect(screen.getByRole('link', { name: 'Flash cards for Ch 6: Three of Five' })).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(url(router)).toBe('/flashcards?chapter=ch06')
    expect(screen.getByText('Card 1 of 2')).toBeInTheDocument()
    expect(heading()).toHaveFocus()

    await goToLastCard(user)
    await user.click(screen.getByRole('link', { name: 'Flash cards for Ch 11: Last Chapter' }))
    expect(url(router)).toBe('/flashcards?chapter=ch11')
    expect(heading()).toHaveFocus()
  })
})
