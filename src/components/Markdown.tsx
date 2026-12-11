import type { ReactNode } from 'react'

/**
 * Renders the small Markdown subset that content uses (ADR-002): paragraphs,
 * bullet and numbered lists, **bold**, `code` and [links](https://…).
 *
 * Built in rather than adding a package (CLAUDE.md, Chapter 11: don't add
 * dependencies a story doesn't need). It builds React elements, never HTML
 * strings, so content can't inject markup. Only http(s) links become links.
 */
export default function Markdown({ children }: { children: string }) {
  return <>{parseBlocks(children)}</>
}

function parseBlocks(source: string): ReactNode[] {
  const blocks = source
    .replace(/\r\n/g, '\n')
    .trim()
    .split(/\n\s*\n/)
  return blocks.map((block, i) => {
    const lines = block.split('\n').map((line) => line.trim())
    if (lines.every((line) => /^[-*] /.test(line))) {
      return (
        <ul key={i}>
          {lines.map((line, j) => (
            <li key={j}>{parseInline(line.slice(2))}</li>
          ))}
        </ul>
      )
    }
    if (lines.every((line) => /^\d+\. /.test(line))) {
      return (
        <ol key={i}>
          {lines.map((line, j) => (
            <li key={j}>{parseInline(line.replace(/^\d+\. /, ''))}</li>
          ))}
        </ol>
      )
    }
    return <p key={i}>{parseInline(lines.join(' '))}</p>
  })
}

// `code` | **bold** | [text](url)
const INLINE = /`([^`]+)`|\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g

function parseInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = []
  let last = 0
  for (const match of text.matchAll(INLINE)) {
    const index = match.index ?? 0
    if (index > last) nodes.push(text.slice(last, index))
    const [whole, code, bold, linkText, href] = match
    const key = nodes.length
    if (code !== undefined) {
      nodes.push(<code key={key}>{code}</code>)
    } else if (bold !== undefined) {
      nodes.push(<strong key={key}>{parseInline(bold)}</strong>)
    } else if (/^https?:\/\//.test(href)) {
      nodes.push(
        <a key={key} href={href} target="_blank" rel="noopener noreferrer">
          {linkText}
        </a>,
      )
    } else {
      nodes.push(linkText ?? whole)
    }
    last = index + whole.length
  }
  if (last < text.length) nodes.push(text.slice(last))
  return nodes
}
