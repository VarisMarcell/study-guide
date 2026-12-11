import { Component, createElement, Suspense, type ReactNode } from 'react'
import type { AnimationEntry } from '../content/types'
import { lazyAnimation } from './lazyAnimation'

/**
 * Shows one chapter animation (story #48). The component is loaded lazily from
 * the entry's `load()`, so animation code only downloads when its chapter page
 * opens. While it loads, or if it fails to load, the entry's title and text
 * description are shown instead, so the content is never lost.
 */
export default function AnimationSlot({ entry }: { entry: AnimationEntry }) {
  const fallback = <AnimationPlaceholder entry={entry} />
  return (
    <LoadErrorBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        {/* lazyAnimation caches one component per entry, so this never remounts. */}
        {createElement(lazyAnimation(entry))}
      </Suspense>
    </LoadErrorBoundary>
  )
}

function AnimationPlaceholder({ entry }: { entry: AnimationEntry }) {
  return (
    <figure className="animation-placeholder">
      <figcaption>
        <strong>{entry.title}</strong>
        <p>{entry.description}</p>
      </figcaption>
    </figure>
  )
}

/** Shows the placeholder instead of crashing the page if an animation fails to load. */
class LoadErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}
