import type { ReactNode } from 'react'

export interface ScrollAreaProps {
  /** Names the region for screen readers, e.g. "Quorum sizes table". */
  label: string
  children: ReactNode
}

/**
 * Wraps content that may be wider than a phone screen, such as a table, so it
 * scrolls sideways inside its own box instead of making the page scroll
 * (story #25, WCAG 2.2 SC 1.4.10). It's a labelled region that can be focused
 * with Tab, so keyboard users can scroll it with the arrow keys.
 */
export default function ScrollArea({ label, children }: ScrollAreaProps) {
  return (
    // A scrollable region must be focusable so keyboard users can scroll it.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    <div className="scroll-area" role="region" aria-label={label} tabIndex={0}>
      {children}
    </div>
  )
}
