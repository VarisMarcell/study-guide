import { slowerIsntSafer, theGap } from '../../../animations/intro/text'
import type { AnimationEntry } from '../../types'

// Introduction: animations (epic #4, story #80; registered in #27).
// Format: docs/adr/002-content-format.md
export const animations: AnimationEntry[] = [
  {
    id: 'intro-an-01',
    chapter: 'intro',
    section: 'speed-vs-care',
    bookRef: 'p. ix, Figure I.1',
    ...theGap,
    load: () => import('../../../animations/intro/TheGap'),
  },
  {
    id: 'intro-an-02',
    chapter: 'intro',
    section: 'slower-isnt-safer',
    bookRef: 'pp. ix–x',
    ...slowerIsntSafer,
    load: () => import('../../../animations/intro/SlowerIsntSafer'),
  },
]
