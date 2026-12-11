import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createHashRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it } from 'vitest'
import { routes } from '../src/routes'
import { expectNoA11yViolations } from './a11y'

// Smoke test: the real route config renders in a DOM, the way main.tsx does it.
function renderApp() {
  return render(<RouterProvider router={createHashRouter(routes)} />)
}

describe('App', () => {
  afterEach(() => {
    window.location.hash = ''
  })

  it('renders the home page with its heading and landmarks', async () => {
    const { container } = renderApp()
    expect(
      screen.getByRole('heading', { level: 1, name: 'CPTR-495 Study Guide' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('banner')).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument()
    expect(screen.getByRole('main')).toBeInTheDocument()
    expect(document.title).toBe('CPTR-495 Study Guide')
    await expectNoA11yViolations(container)
  })

  it('uses hash routing when you follow a nav link', async () => {
    const user = userEvent.setup()
    const { container } = renderApp()
    const nav = within(screen.getByRole('navigation', { name: 'Main' }))
    await user.click(nav.getByRole('link', { name: 'Practice' }))
    expect(window.location.hash).toBe('#/practice')
    expect(nav.getByRole('link', { name: 'Practice' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    await expectNoA11yViolations(container)
  })
})
