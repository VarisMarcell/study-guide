import type { ChapterMeta } from '../../types'

// Sections start from the topic list in Lab5.pdf ("Cover at least"). Add more
// if the book has them, but don't rename an id once content uses it.
export const meta: ChapterMeta = {
  id: 'ch07',
  number: 7,
  title: 'The Contract Is the Architecture',
  sections: [
    { id: 'the-incident', title: 'The incident: Cloudflare, November 18, 2025' },
    { id: 'unwritten-contracts', title: "Unwritten contracts and Hyrum's Law" },
    { id: 'contract-tests', title: 'Contract tests' },
    { id: 'schema-evolution', title: 'Schema evolution' },
    { id: 'versioning-sunsets', title: 'Versioning and sunsets' },
    { id: 'tolerant-readers', title: 'Tolerant readers' },
    { id: 'strangler-fig', title: 'The strangler fig' },
  ],
}
