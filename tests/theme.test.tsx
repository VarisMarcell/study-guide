// Story #184: the System / Light / Dark theme switch.
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { routes } from '../src/routes'
import {
  applyThemeChoice,
  readThemeChoice,
  saveThemeChoice,
  THEME_STORAGE_KEY,
  type ThemeStorage,
} from '../src/theme/theme'
import { expectNoA11yViolations } from './a11y'

// Built from this file's location; see the note in tests/reflow.test.tsx.
const root = join(dirname(fileURLToPath(import.meta.url)), '..')

function fakeStorage(initial: Record<string, string> = {}): ThemeStorage {
  const data = new Map(Object.entries(initial))
  return {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  }
}

const broken: ThemeStorage = {
  getItem: () => {
    throw new Error('blocked')
  },
  setItem: () => {
    throw new Error('blocked')
  },
  removeItem: () => {
    throw new Error('blocked')
  },
}

afterEach(() => {
  localStorage.clear()
  document.documentElement.removeAttribute('data-theme')
  vi.restoreAllMocks()
})

describe('theme storage', () => {
  it('reads the saved choice, or "system" when there is none or it is not valid', () => {
    expect(readThemeChoice(fakeStorage())).toBe('system')
    expect(readThemeChoice(fakeStorage({ [THEME_STORAGE_KEY]: 'dark' }))).toBe('dark')
    expect(readThemeChoice(fakeStorage({ [THEME_STORAGE_KEY]: 'light' }))).toBe('light')
    expect(readThemeChoice(fakeStorage({ [THEME_STORAGE_KEY]: 'purple' }))).toBe('system')
    expect(readThemeChoice(null)).toBe('system')
    expect(readThemeChoice(broken)).toBe('system')
  })

  it('saves light and dark, and forgets the choice for system', () => {
    const storage = fakeStorage()
    expect(saveThemeChoice('dark', storage)).toBe(true)
    expect(storage.getItem(THEME_STORAGE_KEY)).toBe('dark')
    expect(saveThemeChoice('system', storage)).toBe(true)
    expect(storage.getItem(THEME_STORAGE_KEY)).toBeNull()
  })

  it('reports when the choice cannot be saved', () => {
    expect(saveThemeChoice('dark', null)).toBe(false)
    expect(saveThemeChoice('dark', broken)).toBe(false)
  })

  it('sets data-theme on <html> for light and dark, and removes it for system', () => {
    const html = document.createElement('html')
    applyThemeChoice('dark', html)
    expect(html).toHaveAttribute('data-theme', 'dark')
    applyThemeChoice('light', html)
    expect(html).toHaveAttribute('data-theme', 'light')
    applyThemeChoice('system', html)
    expect(html).not.toHaveAttribute('data-theme')
  })
})

describe('index.html applies the saved theme before the first paint', () => {
  const html = readFileSync(join(root, 'index.html'), 'utf8')
  const script = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1])

  it('has one inline script in <head>, before the app loads', () => {
    expect(script).toHaveLength(1)
    expect(html.indexOf('<script>')).toBeLessThan(html.indexOf('</head>'))
    expect(script[0]).toContain(`'${THEME_STORAGE_KEY}'`)
  })

  function runWith(storage: ThemeStorage | 'throws') {
    const el = document.createElement('html')
    const localStorageStub =
      storage === 'throws'
        ? new Proxy(
            {},
            {
              get: () => {
                throw new Error('blocked')
              },
            },
          )
        : storage
    new Function('localStorage', 'document', script[0])(localStorageStub, {
      documentElement: el,
    })
    return el
  }

  it.each(['light', 'dark'])('applies a saved %s theme', (theme) => {
    expect(runWith(fakeStorage({ [THEME_STORAGE_KEY]: theme }))).toHaveAttribute(
      'data-theme',
      theme,
    )
  })

  it('leaves the device setting alone when nothing valid is saved, or storage is blocked', () => {
    expect(runWith(fakeStorage())).not.toHaveAttribute('data-theme')
    expect(runWith(fakeStorage({ [THEME_STORAGE_KEY]: 'purple' }))).not.toHaveAttribute(
      'data-theme',
    )
    expect(runWith('throws')).not.toHaveAttribute('data-theme')
  })
})

describe('ThemeSwitch in the footer', () => {
  function renderApp() {
    const user = userEvent.setup()
    const router = createMemoryRouter(routes, { initialEntries: ['/'] })
    const view = render(<RouterProvider router={router} />)
    const footer = screen.getByRole('contentinfo')
    const select = within(footer).getByRole('combobox', { name: 'Theme' })
    // The Layout's shared polite region (#28).
    const status = [...view.container.querySelectorAll('[role="status"]')].find(
      (el) => !el.closest('main'),
    )
    return { user, select, status, ...view }
  }

  it('offers System, Light and Dark as a labelled select, starting at System', async () => {
    const { select, container } = renderApp()
    expect(
      within(select)
        .getAllByRole('option')
        .map((o) => o.textContent),
    ).toEqual(['System', 'Light', 'Dark'])
    expect(select).toHaveValue('system')
    await expectNoA11yViolations(container)
  })

  it('shows the saved choice when the page opens', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'light')
    expect(renderApp().select).toHaveValue('light')
  })

  it('applies, saves and announces each choice', async () => {
    const { user, select, status, container } = renderApp()

    await user.selectOptions(select, 'dark')
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
    await waitFor(() => expect(status).toHaveTextContent('Dark theme on'))
    await expectNoA11yViolations(container)

    await user.selectOptions(select, 'light')
    expect(document.documentElement).toHaveAttribute('data-theme', 'light')
    await waitFor(() => expect(status).toHaveTextContent('Light theme on'))

    await user.selectOptions(select, 'system')
    expect(document.documentElement).not.toHaveAttribute('data-theme')
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBeNull()
    await waitFor(() => expect(status).toHaveTextContent('System theme on'))
  })

  it('still changes the theme when it cannot be saved, and says so', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked')
    })
    const { user, select, status } = renderApp()
    await user.selectOptions(select, 'dark')
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
    await waitFor(() =>
      expect(status).toHaveTextContent("Dark theme on. It can't be saved in this browser."),
    )
  })

  it('can be reached with Tab', async () => {
    const { user, select } = renderApp()
    // A native <select>, so the browser handles arrow keys on it (checked in the
    // browser; jsdom doesn't). Here: Tab gets to it.
    for (let i = 0; i < 300 && document.activeElement !== select; i++) await user.tab()
    expect(select).toHaveFocus()
  })
})
