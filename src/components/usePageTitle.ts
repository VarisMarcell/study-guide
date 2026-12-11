import { useEffect } from 'react'
import { siteTitle } from '../site'

/** Format a page's document title, e.g. "Flash cards – CPTR-495 Study Guide". */
export function pageTitle(title?: string) {
  return title ? `${title} – ${siteTitle()}` : siteTitle()
}

/** Every page calls this once so each route has a unique document title (#22). */
export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = pageTitle(title)
  }, [title])
}
