import { Component, createElement, Suspense, type ReactNode } from 'react'
import type { AnimationEntry } from '../content/types'
import { lazyAnimation } from './lazyAnimation'

/**
 * Shows one chapter animation (story #48). The component is loaded lazily from
 * the entry's `load()`, so animation code only downloads when its chapter page
 * opens. While it loads, or if it fails to load, the entry's title and text
 * description are shown instead, so the content is never lost.
 *
 * The placeholder is laid out like AnimationFrame: a stage of the animation's
 * aspect ratio, a row as tall as the Play/Pause button, then the caption. So
 * when the animation appears, nothing below it moves (story #186).
 */
export default function AnimationSlot({ entry }: { entry: AnimationEntry }) {
  return (
    <LoadErrorBoundary fallback={<AnimationPlaceholder entry={entry} failed />}>
      <Suspense fallback={<AnimationPlaceholder entry={entry} />}>
        {/* lazyAnimation caches one component per entry, so this never remounts. */}
        {createElement(lazyAnimation(entry))}
      </Suspense>
    </LoadErrorBoundary>
  )
}

/** Used when an entry doesn't give its aspect ratio: the common 400 × 300 drawing. */
export const DEFAULT_ASPECT_RATIO = '4 / 3'

function AnimationPlaceholder({
  entry,
  failed = false,
}: {
  entry: AnimationEntry
  failed?: boolean
}) {
  return (
    <figure className="animation-placeholder">
      <div
        className="animation-placeholder__stage"
        style={{ aspectRatio: entry.aspectRatio ?? DEFAULT_ASPECT_RATIO }}
      >
        <p>
          {failed
            ? "This animation couldn't load. The description below says what it shows."
            : 'Loading animation…'}
        </p>
      </div>
      {/* Holds the space of AnimationFrame's Play/Pause button. */}
      <div className="animation-placeholder__controls" />
      <figcaption className="animation-placeholder__caption">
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
