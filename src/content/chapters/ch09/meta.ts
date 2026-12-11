import type { ChapterMeta } from '../../types'

// Sections start from the topic list in Lab5.pdf ("Cover at least"). Add more
// if the book has them, but don't rename an id once content uses it.
export const meta: ChapterMeta = {
  id: 'ch09',
  number: 9,
  title: 'What You Keep Can Hurt You',
  sections: [
    { id: 'the-incident', title: 'The incident: AT&T vendor breach' },
    { id: 'retention-blast-radius', title: 'Retention as blast radius' },
    { id: 'data-inventory', title: 'Data inventory' },
    { id: 'retention-as-code', title: 'Retention as code' },
    { id: 'erasure-fan-out', title: 'Erasure fan-out' },
    { id: 'crypto-shredding', title: 'Crypto-shredding' },
    { id: 'legal-hold', title: 'Legal hold' },
    { id: 'ai-angle', title: 'The AI angle' },
  ],
}
