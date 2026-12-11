/**
 * Light, dark or system theme (story #184).
 *
 * The choice is saved in `localStorage` and shown by setting `data-theme` on
 * <html>, which src/styles/tokens.css reads. "System" removes the attribute, so
 * the page follows the device's `prefers-color-scheme` again.
 *
 * index.html repeats the read-and-apply step in a tiny inline script, so the
 * saved theme is on <html> before the first paint (no flash of the wrong
 * theme). tests/theme.test.tsx checks the two stay in step.
 */

export type ThemeChoice = 'system' | 'light' | 'dark'

export const THEME_CHOICES: readonly { value: ThemeChoice; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
]

export const THEME_STORAGE_KEY = 'study-guide:theme'

/** The part of `Storage` the theme uses, so tests can pass a fake. */
export type ThemeStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

/** `localStorage`, or null where reading it throws (some locked-down browsers). */
export function browserStorage(): ThemeStorage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage
  } catch {
    return null
  }
}

function isChoice(value: unknown): value is ThemeChoice {
  return value === 'system' || value === 'light' || value === 'dark'
}

/** The saved choice, or "system" when nothing (or nothing valid) is saved. */
export function readThemeChoice(storage: ThemeStorage | null = browserStorage()): ThemeChoice {
  try {
    const saved = storage?.getItem(THEME_STORAGE_KEY)
    return isChoice(saved) ? saved : 'system'
  } catch {
    return 'system'
  }
}

/** Saves the choice. Returns false if it couldn't be saved (it still applies now). */
export function saveThemeChoice(
  choice: ThemeChoice,
  storage: ThemeStorage | null = browserStorage(),
): boolean {
  if (!storage) return false
  try {
    if (choice === 'system') storage.removeItem(THEME_STORAGE_KEY)
    else storage.setItem(THEME_STORAGE_KEY, choice)
    return true
  } catch {
    return false
  }
}

/** Shows the choice: data-theme on <html>, or none for "system". */
export function applyThemeChoice(
  choice: ThemeChoice,
  root: HTMLElement = document.documentElement,
) {
  if (choice === 'system') root.removeAttribute('data-theme')
  else root.setAttribute('data-theme', choice)
}

/** What a screen reader hears after a change, e.g. "Dark theme on". */
export function themeAnnouncement(choice: ThemeChoice): string {
  return choice === 'system'
    ? 'System theme on: follows your device setting'
    : `${choice === 'dark' ? 'Dark' : 'Light'} theme on`
}
