import { badFeatureFile, stranglerFig } from '../../../animations/ch07/text'
import type { AnimationEntry } from '../../types'

// The Contract Is the Architecture: animations (epic #4, story #89).
// Format: docs/adr/002-content-format.md
export const animations: AnimationEntry[] = [
  {
    id: 'ch07-an-01',
    chapter: 'ch07',
    section: 'tolerant-readers',
    bookRef: 'pp. 141–156, Figures 7.3, 7.7 and 7.16',
    ...badFeatureFile,
    load: () => import('../../../animations/ch07/BadFeatureFile'),
  },
  {
    id: 'ch07-an-02',
    chapter: 'ch07',
    section: 'strangler-fig',
    bookRef: 'pp. 153–154, Figure 7.14',
    ...stranglerFig,
    load: () => import('../../../animations/ch07/StranglerFig'),
  },
]
