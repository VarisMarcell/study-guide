import type { ChapterMeta } from '../../types'

// Sections start from the topic list in Lab5.pdf ("Cover at least"). Add more
// if the book has them, but don't rename an id once content uses it.
export const meta: ChapterMeta = {
  id: 'intro',
  number: 0,
  title: 'Introduction',
  sections: [
    { id: 'speed-vs-care', title: 'The gap between how fast we build and how carefully' },
    { id: 'slower-isnt-safer', title: "Why slower isn't safer" },
    { id: 'how-the-book-works', title: 'How the book is organized' },
  ],
}
