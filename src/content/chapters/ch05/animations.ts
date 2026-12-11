import { duplicateReruns, recordFirst } from '../../../animations/ch05/text'
import type { AnimationEntry } from '../../types'

// Exactly Once: animations (epic #4, story #87). Format: docs/adr/002-content-format.md
export const animations: AnimationEntry[] = [
  {
    id: 'ch05-an-01',
    chapter: 'ch05',
    section: 'the-incident',
    bookRef: 'pp. 90–91, Figure 5.1',
    ...duplicateReruns,
    load: () => import('../../../animations/ch05/DuplicateReruns'),
  },
  {
    id: 'ch05-an-02',
    chapter: 'ch05',
    section: 'races',
    bookRef: 'p. 93, Figure 5.3',
    ...recordFirst,
    load: () => import('../../../animations/ch05/RecordFirst'),
  },
]
