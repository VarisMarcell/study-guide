import type { ChapterMeta } from '../../types'

// Sections start from the topic list in Lab5.pdf ("Cover at least"). Add more
// if the book has them, but don't rename an id once content uses it.
export const meta: ChapterMeta = {
  id: 'ch06',
  number: 6,
  title: 'Three of Five',
  sections: [
    { id: 'the-incident', title: 'The incident: Coinbase loses its quorum' },
    { id: 'cap-pacelc', title: 'CAP and PACELC' },
    { id: 'quorums', title: 'Quorums across failure domains' },
    { id: 'leader-election', title: 'Leader election' },
    { id: 'replication-lag', title: 'Replication lag' },
  ],
}
