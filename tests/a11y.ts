import axe, { type Result } from 'axe-core'

/**
 * Fails the test if axe finds WCAG 2.2 A/AA problems in `container` (story #17).
 *
 * Use it in every component test:
 *
 *   const { container } = render(<MyThing />)
 *   await expectNoA11yViolations(container)
 *
 * Only WCAG rules run, not axe's "best practice" rules, so a component can be
 * checked on its own without a full page (landmarks, one <h1>, and so on).
 *
 * jsdom has no layout or real colors, so axe can't check color contrast here.
 * Contrast is covered by tests/contrast.test.ts against src/styles/tokens.css.
 */
export async function expectNoA11yViolations(container: Element = document.body) {
  const results = await axe.run(container, {
    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
    rules: { 'color-contrast': { enabled: false } },
  })
  if (results.violations.length > 0) {
    // List every problem, what it is, where it is, and how to fix it.
    const problems = results.violations.map(describeViolation).join('\n\n')
    throw new Error(`Accessibility problems found by axe:\n\n${problems}`)
  }
}

function describeViolation(violation: Result) {
  const where = violation.nodes.map((node) => `  - ${node.html}`).join('\n')
  return `${violation.id}: ${violation.help}\n${where}\n  How to fix: ${violation.helpUrl}`
}
