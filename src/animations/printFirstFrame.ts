/**
 * Prints every animation on its first frame (story #185).
 *
 * A CSS animation prints whatever frame it happens to be on, which may be
 * halfway through a move. Each animation's first frame is designed to show
 * the whole idea on its own (it's the reduced-motion fallback, see ADR-001),
 * so that's the one to print.
 *
 * Before printing, this rewinds the CSS animations inside every animation
 * stage to time 0; print.css pauses them there. After printing, each one goes
 * back to where it was. It only sets `currentTime`, never calls play() or
 * pause(), so the Play/Pause button (which uses `animation-play-state`) keeps
 * working afterwards.
 *
 * Call it once at startup; it returns a function that removes the listeners.
 */
export function printAnimationsFromFirstFrame(win: Window): () => void {
  let saved: [Animation, CSSNumberish | null][] = []

  function rewind() {
    saved = []
    for (const stage of win.document.querySelectorAll('.animation-frame__stage')) {
      // getAnimations is missing in some test environments and old browsers.
      if (typeof stage.getAnimations !== 'function') continue
      for (const animation of stage.getAnimations({ subtree: true })) {
        saved.push([animation, animation.currentTime])
        animation.currentTime = 0
      }
    }
  }

  function restore() {
    for (const [animation, time] of saved) animation.currentTime = time
    saved = []
  }

  win.addEventListener('beforeprint', rewind)
  win.addEventListener('afterprint', restore)
  return () => {
    win.removeEventListener('beforeprint', rewind)
    win.removeEventListener('afterprint', restore)
  }
}
