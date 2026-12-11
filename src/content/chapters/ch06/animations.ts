import { quorumPlacement, replicaLag } from '../../../animations/ch06/text'
import type { AnimationEntry } from '../../types'

// Three of Five: animations (epic #4, story #88). Format: docs/adr/002-content-format.md
export const animations: AnimationEntry[] = [
  {
    id: 'ch06-an-01',
    chapter: 'ch06',
    section: 'quorums',
    bookRef: 'pp. 114–115, Figures 6.4–6.5',
    ...quorumPlacement,
    load: () => import('../../../animations/ch06/QuorumPlacement'),
  },
  {
    id: 'ch06-an-02',
    chapter: 'ch06',
    section: 'replication-lag',
    bookRef: 'pp. 122–124, Figures 6.11 and 6.13',
    ...replicaLag,
    load: () => import('../../../animations/ch06/ReplicaLag'),
  },
]
