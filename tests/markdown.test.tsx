import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import Markdown from '../src/components/Markdown'

const html = (source: string) => renderToStaticMarkup(<Markdown>{source}</Markdown>)

describe('Markdown', () => {
  it('splits paragraphs on blank lines and joins wrapped lines', () => {
    expect(html('One\nstill one.\n\nTwo.')).toBe('<p>One still one.</p><p>Two.</p>')
  })

  it('renders bullet and numbered lists', () => {
    expect(html('- a\n- b')).toBe('<ul><li>a</li><li>b</li></ul>')
    expect(html('1. a\n2. b')).toBe('<ol><li>a</li><li>b</li></ol>')
  })

  it('renders bold and code', () => {
    expect(html('An **idempotency key** like `Idempotency-Key`.')).toBe(
      '<p>An <strong>idempotency key</strong> like <code>Idempotency-Key</code>.</p>',
    )
  })

  it('links only http(s) URLs, opening in a new tab safely', () => {
    expect(html('[RFC](https://example.com/rfc)')).toBe(
      '<p><a href="https://example.com/rfc" target="_blank" rel="noopener noreferrer">RFC</a></p>',
    )
    expect(html('[bad](javascript:alert(1))')).not.toContain('<a')
  })

  it('escapes HTML in content instead of rendering it', () => {
    expect(html('<script>alert(1)</script>')).toBe('<p>&lt;script&gt;alert(1)&lt;/script&gt;</p>')
  })
})
