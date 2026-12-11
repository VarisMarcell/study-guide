/**
 * Short plain-text snippets for search results (story #52).
 *
 * Explanation bodies are Markdown, so the snippet drops the Markdown symbols
 * and shows a window of text around the first matched term.
 */

/** Characters of text in a snippet, before the ellipses. */
export const SNIPPET_LENGTH = 160

/** Markdown and whitespace reduced to plain, single-spaced text. */
export function plainText(markdown: string): string {
  return (
    markdown
      // [label](url) -> label
      .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
      // Code fences, headings, quotes, list bullets, emphasis, inline code
      .replace(/```[^\n]*/g, ' ')
      .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+\.)\s+/gm, '')
      .replace(/[*_`~|]+/g, '')
      .replace(/\s+/g, ' ')
      .trim()
  )
}

/**
 * About `length` characters of `text` around the first of `terms` found in
 * it, with "…" where text was cut. Starts at the beginning when no term is
 * found (for example when only the title matched).
 */
export function snippet(text: string, terms: readonly string[] = [], length = SNIPPET_LENGTH) {
  const plain = plainText(text)
  if (plain.length <= length) return plain

  const lower = plain.toLowerCase()
  const hits = terms
    .map((t) => lower.indexOf(t.toLowerCase()))
    .filter((i) => i >= 0)
    .sort((a, b) => a - b)
  const first = hits[0] ?? 0

  // Put the match about a third of the way in, then snap to word boundaries.
  let start = Math.max(0, first - Math.floor(length / 3))
  let end = Math.min(plain.length, start + length)
  start = Math.max(0, end - length)
  if (start > 0) start = plain.indexOf(' ', start) + 1 || start
  if (end < plain.length)
    end = plain.lastIndexOf(' ', end) > start ? plain.lastIndexOf(' ', end) : end

  return `${start > 0 ? '…' : ''}${plain.slice(start, end).trim()}${end < plain.length ? '…' : ''}`
}
