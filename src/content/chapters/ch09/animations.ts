import { erasureFanOut, retentionPileUp } from '../../../animations/ch09/text'
import type { AnimationEntry } from '../../types'

// What You Keep Can Hurt You: animations (epic #4, story #91).
// Format: docs/adr/002-content-format.md
export const animations: AnimationEntry[] = [
  {
    id: 'ch09-an-01',
    chapter: 'ch09',
    section: 'retention-blast-radius',
    bookRef: 'p. 197, Figure 9.3',
    ...retentionPileUp,
    load: () => import('../../../animations/ch09/RetentionPileUp'),
  },
  {
    id: 'ch09-an-02',
    chapter: 'ch09',
    section: 'erasure-fan-out',
    bookRef: 'pp. 200–208, Figures 9.6 and 9.13',
    ...erasureFanOut,
    load: () => import('../../../animations/ch09/ErasureFanOut'),
  },
]
