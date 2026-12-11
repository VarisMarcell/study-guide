import type { ChapterMeta } from '../../types'

// Sections start from the topic list in Lab5.pdf ("Cover at least"). Add more
// if the book has them, but don't rename an id once content uses it.
export const meta: ChapterMeta = {
  id: 'ch05',
  number: 5,
  title: 'Exactly Once',
  sections: [
    { id: 'the-incident', title: 'The incident: CircleCI duplicate reruns' },
    { id: 'races', title: 'Races' },
    { id: 'at-least-once', title: 'At-least-once delivery' },
    { id: 'idempotency-keys', title: 'Idempotency keys' },
    { id: 'optimistic-concurrency', title: 'Optimistic concurrency' },
    { id: 'outbox', title: 'The outbox' },
  ],
}
