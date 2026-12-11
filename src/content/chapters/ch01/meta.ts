import type { ChapterMeta } from '../../types'

// Sections start from the topic list in Lab5.pdf ("Cover at least"). Add more
// if the book has them, but don't rename an id once content uses it.
export const meta: ChapterMeta = {
  id: 'ch01',
  number: 1,
  title: 'The Price of Speed',
  sections: [
    { id: 'token-pricing', title: 'Token pricing' },
    { id: 'subscription-vs-api', title: 'Subscription vs. API' },
    { id: 'prompt-caching', title: 'Prompt caching' },
    { id: 'rate-limits', title: 'Rate limits' },
  ],
}
