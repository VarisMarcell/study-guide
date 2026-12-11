import type { ChapterMeta } from '../../types'

// Sections start from the topic list in Lab5.pdf ("Cover at least"). Add more
// if the book has them, but don't rename an id once content uses it.
export const meta: ChapterMeta = {
  id: 'ch04',
  number: 4,
  title: 'Code to Production',
  sections: [
    { id: 'permission-rules', title: 'Permission rules and human in the loop' },
    { id: 'mutation-property-testing', title: 'Mutation and property testing' },
    { id: 'contract-testing', title: 'Contract testing' },
    { id: 'static-analysis', title: 'Static analysis' },
    { id: 'secrets', title: 'Secrets' },
    { id: 'hallucinated-dependencies', title: 'Hallucinated dependencies' },
    { id: 'agent-review', title: 'Agent review' },
    { id: 'evals', title: 'Evals for probabilistic parts' },
    { id: 'risk-tiers', title: 'Risk tiers' },
  ],
}
