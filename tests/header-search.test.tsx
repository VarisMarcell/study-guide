// Story #54: the search box in the site header.
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from 'react-router'
import { describe, expect, it } from 'vitest'
import HeaderSearch from '../src/components/HeaderSearch'
import { expectNoA11yViolations } from './a11y'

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

function renderHeader(path = '/') {
  const user = userEvent.setup()
  const result = render(
    <MemoryRouter initialEntries={[path]}>
      <HeaderSearch />
      <Routes>
        <Route path="*" element={null} />
      </Routes>
      <Location />
      <GoTo to="/practice" />
      <GoTo to="/search?q=quorum" />
    </MemoryRouter>,
  )
  return { user, ...result }
}

const landmark = () => screen.getByRole('search', { name: 'Site' })
const input = () => within(landmark()).getByRole('searchbox', { name: 'Search the study guide' })
const toggle = () => within(landmark()).getByRole('button', { name: 'Search' })
const location = () => screen.getByTestId('location')

describe('HeaderSearch', () => {
  it('is a named search landmark with no a11y violations', async () => {
    const { container } = renderHeader()
    expect(landmark()).toBeInTheDocument()
    expect(input()).toHaveValue('')
    expect(within(landmark()).getByRole('button', { name: 'Submit search' })).toHaveAttribute(
      'type',
      'submit',
    )
    await expectNoA11yViolations(container)
  })

  it('goes to /search with the query on Enter', async () => {
    const { user } = renderHeader('/chapter/ch05')
    await user.type(input(), 'idempotency key{Enter}')
    expect(location()).toHaveTextContent('/search?q=idempotency%20key')
  })

  it('shows the search page’s query and keeps its chapters', async () => {
    const { user } = renderHeader('/search?q=quorum&ch=ch06')
    expect(input()).toHaveValue('quorum')
    await user.clear(input())
    await user.type(input(), 'leader{Enter}')
    expect(location()).toHaveTextContent('/search?q=leader&ch=ch06')
  })

  it('follows the URL: new search query in, cleared on other pages', async () => {
    const { user } = renderHeader('/')
    await user.click(screen.getByRole('button', { name: 'Go to /search?q=quorum' }))
    expect(input()).toHaveValue('quorum')
    await user.click(screen.getByRole('button', { name: 'Go to /practice' }))
    expect(input()).toHaveValue('')
  })

  it('opens from its button on phones, and Escape closes it', async () => {
    const { user, container } = renderHeader()
    expect(toggle()).toHaveAttribute('aria-expanded', 'false')
    expect(toggle()).toHaveAttribute('aria-controls', input().closest('form')!.id)

    await user.click(toggle())
    expect(toggle()).toHaveAttribute('aria-expanded', 'true')
    expect(input()).toHaveFocus()
    await expectNoA11yViolations(container)

    await user.keyboard('{Escape}')
    expect(toggle()).toHaveAttribute('aria-expanded', 'false')
    expect(toggle()).toHaveFocus()
  })
})

describe('HeaderSearch on phones (CSS)', () => {
  const css = readFileSync(
    join(dirname(fileURLToPath(import.meta.url)), '../src/components/HeaderSearch.css'),
    'utf8',
  ).replace(/\/\*[\s\S]*?\*\//g, '')
  const phones = /@media\s*\(\s*max-width:\s*47\.99rem\s*\)\s*\{([\s\S]*?)\n\}/.exec(css)?.[1] ?? ''

  it('collapses to a 44×44 button, matching the nav menu button', () => {
    const button = /\.header-search__toggle\s*\{([^}]*)\}/.exec(phones)?.[1] ?? ''
    expect(button).toMatch(/width:\s*44px/)
    expect(button).toMatch(/height:\s*44px/)
    expect(phones).toMatch(/\.header-search__form\s*\{[^}]*display:\s*none/)
  })

  it('opens on its own full-width row without a fixed width', () => {
    expect(phones).toMatch(/\.header-search\[data-open='true'\]\s*\{[^}]*flex-basis:\s*100%/)
    expect(css).not.toMatch(/100vw/)
  })
})
