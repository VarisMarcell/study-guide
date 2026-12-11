import { expandContract, nPlusOne } from '../../../animations/ch08/text'
import type { AnimationEntry } from '../../types'

// Where the Data Lives: animations (epic #4, story #90). Format: docs/adr/002-content-format.md
export const animations: AnimationEntry[] = [
  {
    id: 'ch08-an-01',
    chapter: 'ch08',
    section: 'expand-contract',
    bookRef: 'pp. 173–174, Figure 8.10',
    ...expandContract,
    load: () => import('../../../animations/ch08/ExpandContract'),
  },
  {
    id: 'ch08-an-02',
    chapter: 'ch08',
    section: 'n-plus-one',
    bookRef: 'pp. 179–180, Figure 8.16',
    ...nPlusOne,
    load: () => import('../../../animations/ch08/NPlusOne'),
  },
]
