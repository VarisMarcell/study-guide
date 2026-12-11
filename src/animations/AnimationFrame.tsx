import { useId, useState, type ReactNode } from 'react'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'
import './AnimationFrame.css'

type AnimationFrameProps = {
  /** Short name shown above the description, e.g. "A request and its response". */
  title: string
  /**
   * The text alternative: what the animation shows, in full sentences. Someone who
   * can't see the animation should learn the same thing from this.
   */
  description: string
  /**
   * The animation itself: inline SVG or HTML animated with CSS keyframes. It is hidden
   * from screen readers, because `description` says the same thing in words.
   *
   * Make the paused state make sense on its own (story #18): with reduced motion the
   * animation starts paused, so its first frame is the static fallback.
   */
  children: ReactNode
}

/**
 * The shared wrapper for every animation in the guide (story #18, ADR-001).
 *
 * It gives each animation:
 * - a Play/Pause button that pauses every CSS animation inside it. Its accessible
 *   name ends with the title ("Pause animation: Why slower isn't safer"), so with two
 *   animations on a page a screen reader user can tell the buttons apart (#30).
 * - reduced motion: if the OS asks for less motion, it starts paused. The user can
 *   still press Play.
 * - a visible text alternative, linked to the figure
 *
 * Build an animation by putting CSS keyframe animations inside `children`. Don't
 * write your own play/pause or reduced-motion logic. See `example/RequestResponse.tsx`.
 */
export default function AnimationFrame({ title, description, children }: AnimationFrameProps) {
  const prefersReducedMotion = usePrefersReducedMotion()
  // null until the user presses the button; after that their choice wins.
  const [userWantsPlaying, setUserWantsPlaying] = useState<boolean | null>(null)
  const playing = userWantsPlaying ?? !prefersReducedMotion
  const titleId = useId()
  const descriptionId = useId()

  return (
    <figure className="animation-frame" aria-labelledby={titleId} aria-describedby={descriptionId}>
      <div className="animation-frame__stage" data-playing={playing} aria-hidden="true">
        {children}
      </div>
      <div className="animation-frame__controls">
        <button
          type="button"
          className="animation-frame__button"
          onClick={() => setUserWantsPlaying(!playing)}
        >
          {playing ? 'Pause animation' : 'Play animation'}
          <span className="animation-frame__sr">: {title}</span>
        </button>
      </div>
      <figcaption className="animation-frame__caption">
        <strong id={titleId}>{title}</strong>
        <p id={descriptionId}>{description}</p>
      </figcaption>
    </figure>
  )
}
