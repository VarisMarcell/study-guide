// Story #28: changes that don't move focus are announced to screen readers
// through one shared polite live region (and an urgent one for rare cases).
import { act, fireEvent, render, screen } from '@testing-library/react'
import { createHashRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AnnouncerProvider } from '../src/components/Announcer'
import Button from '../src/components/Button'
import { ANNOUNCE_DELAY_MS, CLEAR_AFTER_MS, useAnnounce } from '../src/components/useAnnounce'
import { routes } from '../src/routes'
import { expectNoA11yViolations } from './a11y'

/** A stand-in for a feature: a button whose result is announced. */
function CheckAnswer({ message = 'Correct', urgent = false }) {
  const announce = useAnnounce()
  return <Button onClick={() => announce(message, { urgent })}>Check answer</Button>
}

function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms)
  })
}

describe('AnnouncerProvider', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  // fireEvent (not user-event) because these tests control time with fake timers.
  function setup(element = <CheckAnswer />) {
    return render(<AnnouncerProvider>{element}</AnnouncerProvider>)
  }

  function clickCheck() {
    fireEvent.click(screen.getByRole('button', { name: 'Check answer' }))
  }

  it('renders one polite and one urgent live region, empty and hidden', () => {
    setup()
    const status = screen.getByRole('status')
    const alert = screen.getByRole('alert')
    expect(status).toHaveAttribute('aria-live', 'polite')
    expect(status).toHaveAttribute('aria-atomic', 'true')
    expect(alert).toHaveAttribute('aria-live', 'assertive')
    expect(status).toBeEmptyDOMElement()
    expect(alert).toBeEmptyDOMElement()
    expect(status.style.clipPath).toBe('inset(50%)')
  })

  it('announces a message politely after a short delay', () => {
    setup()
    clickCheck()
    advance(ANNOUNCE_DELAY_MS)
    expect(screen.getByRole('status')).toHaveTextContent('Correct')
    expect(screen.getByRole('alert')).toBeEmptyDOMElement()
  })

  it('announces the same message again when it repeats', () => {
    setup(<CheckAnswer message="Not quite" />)
    clickCheck()
    advance(ANNOUNCE_DELAY_MS)
    expect(screen.getByRole('status')).toHaveTextContent('Not quite')

    clickCheck()
    // Cleared first, so screen readers notice the second "Not quite".
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
    advance(ANNOUNCE_DELAY_MS)
    expect(screen.getByRole('status')).toHaveTextContent('Not quite')
  })

  it('uses the urgent region only when asked', () => {
    setup(<CheckAnswer message="Time is up" urgent />)
    clickCheck()
    advance(ANNOUNCE_DELAY_MS)
    expect(screen.getByRole('alert')).toHaveTextContent('Time is up')
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })

  it('clears the message later so it is not read again by accident', () => {
    setup()
    clickCheck()
    advance(ANNOUNCE_DELAY_MS)
    expect(screen.getByRole('status')).toHaveTextContent('Correct')
    advance(CLEAR_AFTER_MS)
    expect(screen.getByRole('status')).toBeEmptyDOMElement()
  })

  it('does nothing, without crashing, when there is no provider', () => {
    render(<CheckAnswer />)
    clickCheck()
    advance(ANNOUNCE_DELAY_MS)
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})

describe('Layout', () => {
  afterEach(() => {
    window.location.hash = ''
  })

  it('gives every page exactly one set of live regions', async () => {
    const { container } = render(<RouterProvider router={createHashRouter(routes)} />)
    expect(screen.getAllByRole('status')).toHaveLength(1)
    expect(screen.getAllByRole('alert')).toHaveLength(1)
    await expectNoA11yViolations(container)
  })
})
