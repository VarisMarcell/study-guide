import { cacheLoop, tokenMeter } from '../../../animations/ch01/text'
import type { AnimationEntry } from '../../types'

// The Price of Speed: animations (epic #4, story #83). Format: docs/adr/002-content-format.md
export const animations: AnimationEntry[] = [
  {
    id: 'ch01-an-01',
    chapter: 'ch01',
    section: 'token-pricing',
    bookRef: 'p. 2, Figure 1.1; Table 1.1',
    ...tokenMeter,
    load: () => import('../../../animations/ch01/TokenMeter'),
  },
  {
    id: 'ch01-an-02',
    chapter: 'ch01',
    section: 'prompt-caching',
    bookRef: 'p. 5, Figure 1.3; p. 7, Figure 1.5',
    ...cacheLoop,
    load: () => import('../../../animations/ch01/CacheLoop'),
  },
]
