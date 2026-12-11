# Styling the study guide

Every color, space, corner and font size comes from a token in
[`src/styles/tokens.css`](../src/styles/tokens.css). Use the tokens instead of picking your
own numbers, so every page and component looks like part of one site (story #183).

## Colors

`--color-bg`, `--color-surface`, `--color-text`, `--color-text-muted`, `--color-accent`,
`--color-accent-hover`, `--color-on-accent`, `--color-border`, `--color-focus`, and the answer
colors `--color-correct(-bg)` and `--color-incorrect(-bg)`.

- Never put a hex value in a component. A new color goes in **both** themes in `tokens.css`.
- When you put one color token on another, add the pair to `PAIRINGS` in
  `src/styles/contrast.ts`; `tests/contrast.test.ts` checks it meets WCAG AA.
- Never show meaning by color alone: add an icon or a word.

## Spacing

Use these for `margin`, `padding` and `gap`. Pick the closest step rather than adding a value.

| Token       | Size    | Typical use                              |
| ----------- | ------- | ---------------------------------------- |
| `--space-1` | 0.25rem | icon gaps, tight label spacing           |
| `--space-2` | 0.5rem  | gaps between related controls            |
| `--space-3` | 0.75rem | space inside list items and small boxes  |
| `--space-4` | 1rem    | card padding, space between paragraphs   |
| `--space-5` | 1.25rem | between a filter row and what it filters |
| `--space-6` | 1.5rem  | between groups on a page                 |
| `--space-7` | 2rem    | between page sections                    |
| `--space-8` | 2.5rem  | before a page's closing section          |

Tiny nudges (a 1–2px border offset or corner, `0.125rem` inside a tag) don't need a token.

## Corners

| Token           | Size     | Use                             |
| --------------- | -------- | ------------------------------- |
| `--radius-sm`   | 0.375rem | buttons, inputs, answer choices |
| `--radius-md`   | 0.5rem   | cards and panels                |
| `--radius-pill` | 999px    | tags and chips                  |

## Font sizes

Body text is `--font-size-base` (1rem). Headings get their sizes from `src/styles/base.css`.
Use rem-based tokens so text zoom works.

| Token              | Size      | Use                         |
| ------------------ | --------- | --------------------------- |
| `--font-size-xs`   | 0.875rem  | tags, footers, small labels |
| `--font-size-sm`   | 0.9375rem | secondary text in cards     |
| `--font-size-base` | 1rem      | body text                   |
| `--font-size-lg`   | 1.125rem  | card titles, questions      |
| `--font-size-xl`   | 1.25rem   | flash-card text, `h3`       |
| `--font-size-2xl`  | 1.5rem    | `h2`                        |

## Cards

Home chapters, practice problems, flash cards, animations and other boxed panels share one look:

```css
.my-card {
  padding: var(--card-padding);
  border: 1px solid var(--color-border);
  border-radius: var(--card-radius);
  background: var(--color-surface);
  color: var(--color-text);
}
```

Things inside a card that need their own background (tags, feedback boxes) use `--color-bg`
so they stand out from the card's surface.

## Also

- Use `Button.tsx` for every button; it already uses these tokens and is at least 44×44 px.
- Focus rings come from `src/styles/focus.css`. Never remove an outline without a visible
  replacement.
- Phone rules (no sideways scrolling at 320px) are in `src/styles/reflow.css`.
- SVG drawings inside animations (`src/animations/ch*/`) may use their own sizes, since they
  scale with the drawing; their colors still come from the color tokens.
