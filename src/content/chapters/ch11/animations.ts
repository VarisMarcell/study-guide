import { hashCheck, shortLivedCredential } from '../../../animations/ch11/text'
import type { AnimationEntry } from '../../types'

// The Unreviewed Grant: animations (epic #4, story #93). Format: docs/adr/002-content-format.md
export const animations: AnimationEntry[] = [
  {
    id: 'ch11-an-01',
    chapter: 'ch11',
    section: 'hash-pinning',
    bookRef: 'pp. 268, 276',
    ...hashCheck,
    load: () => import('../../../animations/ch11/HashCheck'),
  },
  {
    id: 'ch11-an-02',
    chapter: 'ch11',
    section: 'short-lived-credentials',
    bookRef: 'pp. 280–281, Figure 11.17',
    ...shortLivedCredential,
    load: () => import('../../../animations/ch11/ShortLivedCredential'),
  },
]
