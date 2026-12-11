import type { ChapterMeta } from '../../types'

// Sections start from the topic list in Lab5.pdf ("Cover at least"). Add more
// if the book has them, but don't rename an id once content uses it.
export const meta: ChapterMeta = {
  id: 'ch10',
  number: 10,
  title: 'Someone Else\'s Rows',
  sections: [
    { id: 'tenant-isolation', title: 'Tenant isolation' },
    { id: 'object-level-checks', title: 'Object-level checks' },
    { id: 'row-level-security', title: 'Row-level security' },
    { id: 'failing-closed', title: 'Failing closed' },
    { id: 'isolation-tests', title: 'Isolation tests' },
  ],
}
