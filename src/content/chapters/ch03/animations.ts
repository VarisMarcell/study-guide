import { artifactChain, lethalTrifecta } from '../../../animations/ch03/text'
import type { AnimationEntry } from '../../types'

// Idea to Plan: animations (epic #4, story #85). Format: docs/adr/002-content-format.md
export const animations: AnimationEntry[] = [
  {
    id: 'ch03-an-01',
    chapter: 'ch03',
    section: 'artifact-chain',
    bookRef: 'pp. 32–34, 42, Figures 3.1–3.2',
    ...artifactChain,
    load: () => import('../../../animations/ch03/ArtifactChain'),
  },
  {
    id: 'ch03-an-02',
    chapter: 'ch03',
    section: 'lethal-trifecta',
    bookRef: 'p. 38, Figure 3.6',
    ...lethalTrifecta,
    load: () => import('../../../animations/ch03/LethalTrifecta'),
  },
]
