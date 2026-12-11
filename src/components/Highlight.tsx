import type { ReactNode } from 'react'

function escapeRegExp(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

/**
 * Wraps the words in `text` that start with one of `terms` in <mark>
 * (search results, story #55). Case is ignored. Styles for <mark> live with
 * the component that uses it, in the shared color tokens.
 */
export default function Highlight({ text, terms }: { text: string; terms: readonly string[] }) {
  const words = terms.filter((t) => t.trim() !== '').map(escapeRegExp)
  if (words.length === 0) return text

  // Longest first, so "idempotency" wins over "idem". The capture group keeps
  // the matches in split()'s output, at the odd indexes.
  words.sort((a, b) => b.length - a.length)
  const parts = text.split(new RegExp(`\\b(${words.join('|')})`, 'gi'))
  const nodes: ReactNode[] = parts.map((part, i) =>
    i % 2 === 1 ? <mark key={i}>{part}</mark> : part,
  )
  return <>{nodes}</>
}
