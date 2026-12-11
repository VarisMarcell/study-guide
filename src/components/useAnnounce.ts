import { createContext, useContext } from 'react'

/**
 * Screen reader announcements (story #28, epic #8).
 *
 * Some changes happen without focus moving: answer feedback, a flash card
 * flipping, the number of search results. Sighted users see them; screen
 * reader users only hear them if they're announced. Call `useAnnounce()` and
 * pass it a short sentence:
 *
 *   const announce = useAnnounce()
 *   announce('Correct. Idempotency keys make retries safe.')
 *   announce('12 results for "quorum"')
 *   announce('Session expired', { urgent: true }) // interrupts; use rarely
 *
 * The Layout renders <AnnouncerProvider> (Announcer.tsx), so every page can
 * use it. In a component test, wrap what you render in <AnnouncerProvider>
 * and look for the message with `screen.getByRole('status')`.
 */
export type Announce = (message: string, options?: { urgent?: boolean }) => void

/** How long to wait between clearing a region and writing the new message. */
export const ANNOUNCE_DELAY_MS = 100
/** How long a message stays in the region before it's cleared. */
export const CLEAR_AFTER_MS = 7000

export const AnnounceContext = createContext<Announce>(() => {
  // No provider (e.g. a component rendered on its own in a test): do nothing.
})

/** Returns a function that reads a message out to screen reader users. */
export function useAnnounce(): Announce {
  return useContext(AnnounceContext)
}
