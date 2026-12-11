import type { ChapterMeta } from '../../types'

// Sections start from the topic list in Lab5.pdf ("Cover at least"). Add more
// if the book has them, but don't rename an id once content uses it.
export const meta: ChapterMeta = {
  id: 'ch08',
  number: 8,
  title: 'Where the Data Lives',
  sections: [
    { id: 'the-incident', title: "The incident: Railway's index build" },
    { id: 'migration-locks', title: 'Migration locks' },
    { id: 'expand-contract', title: 'Expand and contract' },
    { id: 'tested-backups', title: 'Tested backups' },
    { id: 'connection-budgets', title: 'Connection budgets' },
    { id: 'n-plus-one', title: 'N+1 queries' },
    { id: 'caching', title: 'Caching' },
    { id: 'agents-and-migrations', title: 'Agents and migrations' },
  ],
}
