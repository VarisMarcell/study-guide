import { mutationTesting, permissionRules } from '../../../animations/ch04/text'
import type { AnimationEntry } from '../../types'

// Code to Production: animations (epic #4, story #86). Format: docs/adr/002-content-format.md
export const animations: AnimationEntry[] = [
  {
    id: 'ch04-an-01',
    chapter: 'ch04',
    section: 'permission-rules',
    bookRef: 'pp. 50–51, Figure 4.2',
    ...permissionRules,
    load: () => import('../../../animations/ch04/PermissionRules'),
  },
  {
    id: 'ch04-an-02',
    chapter: 'ch04',
    section: 'mutation-property-testing',
    bookRef: 'p. 55, Figures 4.6–4.7',
    ...mutationTesting,
    load: () => import('../../../animations/ch04/MutationTesting'),
  },
]
