import type { ChapterMeta } from '../../types'

// Sections start from the topic list in Lab5.pdf ("Cover at least"). Add more
// if the book has them, but don't rename an id once content uses it.
export const meta: ChapterMeta = {
  id: 'ch11',
  number: 11,
  title: 'The Unreviewed Grant',
  sections: [
    { id: 'the-incident', title: 'The incident: the xz backdoor' },
    { id: 'supply-chain-attacks', title: 'Supply-chain attacks' },
    { id: 'hash-pinning', title: 'Hash pinning' },
    { id: 'lockfiles', title: 'Lockfiles' },
    { id: 'provenance', title: 'Provenance' },
    { id: 'short-lived-credentials', title: 'Short-lived credentials' },
    { id: 'release-gates', title: 'Release gates' },
    { id: 'egress-allowlists', title: 'Egress allowlists' },
    { id: 'secret-rotation', title: 'Atomic secret rotation' },
    { id: 'coding-agents', title: 'Coding agents and dependencies' },
  ],
}
