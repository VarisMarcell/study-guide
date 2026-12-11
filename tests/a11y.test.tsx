import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { expectNoA11yViolations } from './a11y'

// Checks the helper itself (story #17): it must pass good markup and catch bad markup.
describe('expectNoA11yViolations', () => {
  it('passes accessible markup', async () => {
    const { container } = render(
      <form>
        <label htmlFor="name">Name</label>
        <input id="name" />
        <img src="diagram.png" alt="Request and response diagram" />
        <button type="submit">Send</button>
      </form>,
    )
    await expectNoA11yViolations(container)
  })

  it('fails on an image with no alt text', async () => {
    // eslint-disable-next-line jsx-a11y/alt-text -- the missing alt is what this test checks
    const { container } = render(<img src="diagram.png" />)
    await expect(expectNoA11yViolations(container)).rejects.toThrow(/image-alt/)
  })

  it('fails on a button with no accessible name', async () => {
    const { container } = render(<button type="button" />)
    await expect(expectNoA11yViolations(container)).rejects.toThrow(/button-name/)
  })

  it('fails on an input with no label', async () => {
    const { container } = render(<input type="text" />)
    await expect(expectNoA11yViolations(container)).rejects.toThrow(/label/)
  })
})
