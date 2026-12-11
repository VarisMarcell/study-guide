import { useSyncExternalStore } from 'react'

/** The media query the OS sets when the user asks for less motion. */
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

function mediaQuery(): MediaQueryList | null {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return null
  return window.matchMedia(REDUCED_MOTION_QUERY)
}

/** Whether the user currently prefers reduced motion. False when it can't be checked. */
export function getPrefersReducedMotion(): boolean {
  return mediaQuery()?.matches ?? false
}

/** Calls `onChange` whenever the preference changes. Returns an unsubscribe function. */
export function subscribeToReducedMotion(onChange: () => void): () => void {
  const query = mediaQuery()
  if (!query) return () => {}
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

/**
 * True when the user has asked their OS for reduced motion (story #18).
 *
 * Updates live if they change the setting while the page is open. Every animation
 * uses this (through `AnimationFrame`) to start paused instead of moving.
 */
export function usePrefersReducedMotion(): boolean {
  // The app never hydrates server HTML, so the "server" snapshot can read the same
  // value. That also lets tests server-render both preferences.
  return useSyncExternalStore(
    subscribeToReducedMotion,
    getPrefersReducedMotion,
    getPrefersReducedMotion,
  )
}
