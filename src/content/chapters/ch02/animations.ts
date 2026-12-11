import { compaction, subagents } from '../../../animations/ch02/text'
import type { AnimationEntry } from '../../types'

// The Finite Window: animations (epic #4, story #84). Format: docs/adr/002-content-format.md
export const animations: AnimationEntry[] = [
  {
    id: 'ch02-an-01',
    chapter: 'ch02',
    section: 'compaction',
    bookRef: 'p. 12, Figure 2.2',
    ...compaction,
    load: () => import('../../../animations/ch02/Compaction'),
  },
  {
    id: 'ch02-an-02',
    chapter: 'ch02',
    section: 'subagents',
    bookRef: 'p. 18, Figure 2.8',
    ...subagents,
    load: () => import('../../../animations/ch02/Subagents'),
  },
]
