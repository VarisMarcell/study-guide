import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { ANNOUNCE_DELAY_MS, AnnounceContext, CLEAR_AFTER_MS, type Announce } from './useAnnounce'

// Hidden on screen but still read by screen readers. Inline so it doesn't
// depend on any stylesheet being loaded.
const visuallyHidden: CSSProperties = {
  position: 'absolute',
  width: '1px',
  height: '1px',
  margin: '-1px',
  padding: 0,
  border: 0,
  overflow: 'hidden',
  clipPath: 'inset(50%)',
  whiteSpace: 'nowrap',
}

/**
 * Renders the two live regions that `useAnnounce()` writes to (story #28):
 * a polite one for most messages and an urgent one that interrupts. The
 * Layout wraps every page in it, so pages don't render their own.
 */
export function AnnouncerProvider({ children }: { children: ReactNode }) {
  const [polite, setPolite] = useState('')
  const [urgent, setUrgent] = useState('')
  // Each region has its own timers, so an urgent message doesn't cancel a
  // polite one that's still waiting to be written.
  const timers = useRef<Record<'polite' | 'urgent', ReturnType<typeof setTimeout>[]>>({
    polite: [],
    urgent: [],
  })

  useEffect(() => {
    const pending = timers.current
    return () => [...pending.polite, ...pending.urgent].forEach(clearTimeout)
  }, [])

  const announce = useCallback<Announce>((message, options) => {
    const region = options?.urgent ? 'urgent' : 'polite'
    const set = region === 'urgent' ? setUrgent : setPolite
    timers.current[region].forEach(clearTimeout)
    // Clear first, then write, so the same message twice in a row
    // ("Not quite", "Not quite") is read both times.
    set('')
    timers.current[region] = [
      setTimeout(() => set(message), ANNOUNCE_DELAY_MS),
      // Clear later, so the old message isn't found again when someone reads
      // the page line by line.
      setTimeout(() => set(''), ANNOUNCE_DELAY_MS + CLEAR_AFTER_MS),
    ]
  }, [])

  return (
    <AnnounceContext.Provider value={announce}>
      {children}
      <div role="status" aria-live="polite" aria-atomic="true" style={visuallyHidden}>
        {polite}
      </div>
      <div role="alert" aria-live="assertive" aria-atomic="true" style={visuallyHidden}>
        {urgent}
      </div>
    </AnnounceContext.Provider>
  )
}
