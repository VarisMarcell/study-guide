import {
  hashCheck,
  movedTag,
  shortLivedCredential,
  tarballGap,
} from '../../../animations/ch11/text'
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
  {
    id: 'ch11-an-03',
    chapter: 'ch11',
    section: 'the-incident',
    bookRef: 'pp. 261–263, Figures 11.1 and 11.3',
    ...tarballGap,
    load: () => import('../../../animations/ch11/TarballGap'),
  },
  {
    id: 'ch11-an-04',
    chapter: 'ch11',
    section: 'hash-pinning',
    bookRef: 'pp. 270–272, Figure 11.11',
    ...movedTag,
    load: () => import('../../../animations/ch11/MovedTag'),
  },
]
