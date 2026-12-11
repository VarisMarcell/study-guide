// Story #25: every page works on a phone at 320 CSS px with no sideways
// scrolling (WCAG 2.2 SC 1.4.10), and text can zoom to 200% (SC 1.4.4).
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import ScrollArea from '../src/components/ScrollArea'

// Build paths from this file's location. Under jsdom, Vite rewrites
// `new URL('…', import.meta.url)` to an http:// URL, which node:fs rejects.
const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const srcDir = join(root, 'src')

function read(path: string, base: string = srcDir): string {
  return readFileSync(join(base, path), 'utf8')
}

/** Every rule in every CSS file under src/, as { file, selector, body }. */
const rules = readdirSync(srcDir, { recursive: true })
  // Use / on every OS, so checks like file.startsWith('animations/') work on Windows too.
  .map((f) => String(f).replaceAll('\\', '/'))
  .filter((f) => f.endsWith('.css'))
  .flatMap((file) =>
    [
      ...read(file)
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .matchAll(/([^{}]+)\{([^{}]*)\}/g),
    ].map((m) => ({ file, selector: m[1].trim(), body: m[2] })),
  )

function offenders(pattern: RegExp, skipFile: (file: string) => boolean = () => false): string[] {
  return rules
    .filter((r) => !skipFile(r.file))
    .flatMap((r) =>
      [...r.body.matchAll(pattern)].map((m) => `${r.file}: ${r.selector} { ${m[0].trim()} }`),
    )
}

// Animations are inline SVG with a viewBox (see CLAUDE.md). There, px are
// drawing units that scale with the picture, not page text sizes, so the
// rem/em rule doesn't apply to them.
function isSvgAnimation(file: string): boolean {
  return file.startsWith('animations/')
}

describe('viewport', () => {
  const html = read('index.html', root)
  const viewport = /<meta\s+name="viewport"\s+content="([^"]*)"/.exec(html)?.[1] ?? ''

  it('fits the page to the device width', () => {
    expect(viewport).toMatch(/width=device-width/)
    expect(viewport).toMatch(/initial-scale=1/)
  })

  it('lets people zoom', () => {
    expect(viewport).not.toMatch(/user-scalable\s*=\s*(no|0)/)
    expect(viewport).not.toMatch(/maximum-scale/)
  })
})

describe('CSS reflows at 320px', () => {
  it('has no fixed width or min-width over 320px', () => {
    const wide = offenders(/(?:^|[;\s])(?:min-)?width\s*:\s*(\d+(?:\.\d+)?)px/g).filter(
      (o) => Number(/(\d+(?:\.\d+)?)px/.exec(o)![1]) > 320,
    )
    expect(wide).toEqual([])
  })

  // Full-width 100vw includes the scrollbar and overflows. Using it inside
  // min()/calc() to stay narrower than the screen is fine.
  it('never sets a width to the full 100vw', () => {
    expect(offenders(/(?:^|[;\s])(?:min-)?width\s*:\s*100vw\b/g)).toEqual([])
  })

  it('sets font sizes in rem or em, so text zoom works', () => {
    expect(offenders(/font-size\s*:[^;]*\dpx/g, isSvgAnimation)).toEqual([])
  })

  it('is loaded by the app', () => {
    expect(read('main.tsx')).toMatch(/import '\.\/styles\/reflow\.css'/)
  })

  const reflow = rules.filter((r) => r.file.endsWith('reflow.css'))

  it('wraps code instead of scrolling it', () => {
    const pre = reflow.find((r) => r.selector === 'pre')?.body ?? ''
    expect(pre).toMatch(/white-space:\s*pre-wrap/)
    expect(pre).toMatch(/overflow-wrap:\s*anywhere/)
  })

  it('keeps media and form controls inside their container', () => {
    const media = reflow.find((r) => r.selector.includes('img'))
    for (const el of ['img', 'svg', 'video', 'input', 'select', 'textarea']) {
      expect(media?.selector).toMatch(new RegExp(`\\b${el}\\b`))
    }
    expect(media?.body).toMatch(/max-width:\s*100%/)
  })

  it('lets .scroll-area scroll sideways on its own', () => {
    expect(reflow.find((r) => r.selector === '.scroll-area')?.body).toMatch(/overflow-x:\s*auto/)
  })
})

describe('ScrollArea', () => {
  const html = renderToStaticMarkup(
    <ScrollArea label="Quorum sizes">
      <table>
        <tbody>
          <tr>
            <td>3</td>
          </tr>
        </tbody>
      </table>
    </ScrollArea>,
  )

  it('is a labelled region that keyboard users can reach and scroll', () => {
    expect(html).toMatch(
      /^<div class="scroll-area" role="region" aria-label="Quorum sizes" tabindex="0">/,
    )
  })

  it('keeps the table a real table inside it', () => {
    expect(html).toContain('<table>')
  })
})
