import type { ChapterMeta } from '../../types'

// Sections start from the topic list in Lab5.pdf ("Cover at least"). Add more
// if the book has them, but don't rename an id once content uses it.
export const meta: ChapterMeta = {
  id: 'ch02',
  number: 2,
  title: 'The Finite Window',
  sections: [
    { id: 'effective-context', title: 'Effective context' },
    { id: 'compaction', title: 'Compaction' },
    { id: 'handoffs', title: 'Handoffs' },
    { id: 'memory-files', title: 'Memory files' },
    { id: 'subagents', title: 'Subagents' },
    { id: 'retrieval', title: 'Retrieval' },
    { id: 'auditing-the-window', title: 'Auditing the window' },
    { id: 'spending-tokens-well', title: 'Spending tokens well' },
  ],
}
