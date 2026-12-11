import { useId, useState, type ChangeEvent } from 'react'
import { useAnnounce } from '../components/useAnnounce'
import {
  applyThemeChoice,
  readThemeChoice,
  saveThemeChoice,
  THEME_CHOICES,
  themeAnnouncement,
  type ThemeChoice,
} from './theme'
import './ThemeSwitch.css'

/**
 * The theme control in the footer (story #184): a labelled <select> with
 * System, Light and Dark. The change shows at once, is saved for next time,
 * and is announced ("Dark theme on"). If the browser won't save it, the theme
 * still changes for this visit and the announcement says so.
 */
export default function ThemeSwitch() {
  const id = useId()
  const announce = useAnnounce()
  const [choice, setChoice] = useState<ThemeChoice>(() => readThemeChoice())

  function change(event: ChangeEvent<HTMLSelectElement>) {
    const next = event.target.value as ThemeChoice
    setChoice(next)
    applyThemeChoice(next)
    const saved = saveThemeChoice(next)
    announce(
      saved
        ? themeAnnouncement(next)
        : `${themeAnnouncement(next)}. It can't be saved in this browser.`,
    )
  }

  return (
    <div className="theme-switch">
      <label htmlFor={id}>Theme</label>
      <select id={id} value={choice} onChange={change}>
        {THEME_CHOICES.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    </div>
  )
}
