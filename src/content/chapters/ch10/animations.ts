import { missingObjectCheck, rowLevelSecurity } from '../../../animations/ch10/text'
import type { AnimationEntry } from '../../types'

// Someone Else's Rows: animations (epic #4, story #92). Format: docs/adr/002-content-format.md
export const animations: AnimationEntry[] = [
  {
    id: 'ch10-an-01',
    chapter: 'ch10',
    section: 'object-level-checks',
    bookRef: 'pp. 228–229, Figure 10.5; p. 239, Figure 10.15',
    ...missingObjectCheck,
    load: () => import('../../../animations/ch10/MissingObjectCheck'),
  },
  {
    id: 'ch10-an-02',
    chapter: 'ch10',
    section: 'row-level-security',
    bookRef: 'pp. 239–241, Figure 10.17',
    ...rowLevelSecurity,
    load: () => import('../../../animations/ch10/RowLevelSecurity'),
  },
]
