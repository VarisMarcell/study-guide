# CLAUDE.md

An interactive study guide for CPTR-495 (Introduction through Chapter 11), built by the
whole class with AI agents and hosted on GitHub Pages:
https://varismarcell.github.io/study-guide/. The lab brief is `Lab5.pdf`.

## Stack

Decided in `docs/adr/001-tech-stack.md`. Don't change it without a new ADR.

- **Vite + React + TypeScript** (strict), **npm** with `package-lock.json` committed
- **Node 24** (what CI uses)
- **TypeScript 6.0**, pinned with `~6.0.x` because `typescript-eslint` doesn't support
  TypeScript 7 yet. Don't upgrade it.
- **React Router** with **hash routing** (`createHashRouter`)
- **Vitest** + React Testing Library, **ESLint** (`jsx-a11y`, `react-hooks`) + **Prettier**
- Animations: **CSS keyframes + inline SVG**, driven by React state (see Animations below)

## Commands

```sh
npm ci              # install exactly what the lockfile says
npm run dev         # local dev server at http://localhost:5173/study-guide/
npm test            # Vitest, run once
npm run lint        # ESLint (npm run lint:fix fixes what it can)
npm run format      # Prettier: rewrite files
npm run format:check  # Prettier: check only, as CI does
npm run build       # type-check + build static site into dist/
npm run preview     # serve dist/ locally, to check the production build
```

CI (`.github/workflows/ci.yml`) runs `npm ci`, `lint`, `format:check`, `test` and `build`
on every PR, and deploys `main` to Pages. Run the same checks locally before opening a PR.

## Testing

- Tests live in `tests/`. `*.test.ts` runs in Node; `*.test.tsx` runs in jsdom with
  React Testing Library, so name component tests `.tsx`.
- **Every component test checks accessibility** with the shared axe helper:

  ```tsx
  import { expectNoA11yViolations } from './a11y'

  const { container } = render(<MyComponent />)
  await expectNoA11yViolations(container)
  ```

  It runs axe's WCAG 2.2 A/AA rules. Don't silence a failure; fix the markup. Color
  contrast isn't checked there (jsdom has no colors); `tests/contrast.test.ts` covers it.

## Folder layout

```
src/
  main.tsx                 app entry: renders the router
  router.tsx               createHashRouter (don't change the router type)
  routes.tsx               the one route config; add new routes here
  pages/                   one component per route
  components/              shared UI; use Button.tsx for every button and
                           ScrollArea.tsx around wide tables
  animations/              AnimationFrame, usePrefersReducedMotion, example/
  animations/chNN/         chapter animation components, lazily loaded
  content/                 all study content (see below)
  styles/                  tokens.css (colors), base.css, contrast.ts
tests/                     Vitest tests (*.test.ts and *.test.tsx)
docs/adr/                  architecture decision records
docs/book/                 the book, one PDF per chapter (check content here)
.github/                   CI workflow and issue templates
```

## Content

Stored as described in `docs/adr/002-content-format.md`. **Before adding content, read
`docs/CONTENT.md`**: an example of each type, which file to edit, and how to check it.

- One TypeScript file per chapter per type, in `src/content/chapters/<intro|ch01..ch11>/`
  (`meta.ts`, `explanations.ts`, `animations.ts`, `problems.ts`, `flashcards.ts`).
- Every item has `id` (`ch05-fc-07`), `chapter`, `section` (an id from that chapter's
  `meta.ts`) and `bookRef` where you checked it.
- Every practice-problem choice needs `feedback`. Exactly one choice is correct.
- Features read content only through `src/content/api.ts`, never from chapter files.
- **Check content against the book.** The chapter PDFs are in `docs/book/` (`intro.pdf`,
  `ch01.pdf` … `ch11.pdf`). Don't invent facts, numbers or quotes. If you can't verify
  something, leave it out and say so in the PR.

## Animations

Follow ADR-001 and copy `src/animations/example/RequestResponse.tsx`:

- Wrap every animation in `AnimationFrame` (`src/animations/AnimationFrame.tsx`). It
  provides the Play/Pause button, starts paused when the user prefers reduced motion,
  and shows the `description` text alternative. Don't write your own versions of these.
- Animate with CSS keyframes on inline SVG or HTML. Pausing works by setting
  `animation-play-state`, so use CSS animations, not JS timers.
- Design the paused first frame so it shows the whole idea on its own: that frame is the
  reduced-motion fallback.
- Need reduced motion elsewhere? Use `usePrefersReducedMotion()`; don't read
  `matchMedia` yourself.

## Ground rules

**Static files only.** Pages has no server, so:

- no backend, database, server-side rendering or runtime API keys
- **hash routes only**: keep `createHashRouter`. Pages has no fallback for other paths,
  so `BrowserRouter` would break refreshes and deep links.
- link with `<Link>` / `useNavigate`, never raw `href="/..."`
- keep `base: '/study-guide/'` in `vite.config.ts`

**Workflow**

- Every change starts from a **story** issue with acceptance criteria.
- Branch name: `story/<issue#>-short-slug`. Never push to `main`, which is protected:
  a PR, 1 approval from someone else, and a green `Build and test` check.
- Plan before writing code. Keep PRs small, one story each, and put `Closes #<n>` in the
  description.
- Before opening a PR, run `npm test` and `npm run lint`, plus `npm run format:check` and
  `npm run build`. CI blocks the merge if any of them fail.
- Only touch the files your story owns. Don't reformat or refactor other people's files.
- Never commit secrets, `.env` files, `node_modules/` or `dist/`.

**Accessibility (WCAG 2.2 AA, epic #8)**

- **Semantic HTML first.** Use `<button>`, `<Link>`, `<label>`, `<fieldset>`/`<legend>`
  and headings. Add ARIA only when no element does the job. No `onClick` on a `<div>`.
- **Keyboard.** Everything works with Tab, Shift+Tab, Enter and Space (Esc closes
  things). DOM order matches visual order. No positive `tabindex`, and never remove the
  focus outline without a visible replacement.
- **Screen readers.** Every control has an accessible name. Pages render one `<h1>`, and
  headings don't skip levels. Announce results of actions (card flips, search counts)
  with `useAnnounce()` from `src/components/useAnnounce.ts`; the Layout renders the live
  region. A result shown in place, like `ProblemCard`'s feedback, may be its own
  `role="status"` instead. Never announce the same message both ways.
- **Text alternatives.** Informative images get alt text, decorative ones `alt=""`. Every
  animation has a written description of what it shows.
- **Color.** Use only the tokens in `src/styles/tokens.css`, never hex values in
  components. When you put one token on another, add the pair to `PAIRINGS` in
  `src/styles/contrast.ts` so the contrast test checks it. Never show meaning by color
  alone: right and wrong answers also get an icon or a word.
- **Motion.** Animations have play/pause. With `prefers-reduced-motion: reduce` they show
  a static end state or step on click. Nothing flashes more than 3 times a second.
- **Phones.** No sideways scrolling at 320px wide; long code and tables scroll in their
  own box. Don't disable zoom. Tap targets are at least 24×24 px, main actions 44×44.
- **Before a PR**, tab through your page with only the keyboard, and test keyboard use in
  interactive components.

**Dependencies (Chapter 11)**

- Don't add a package unless the story needs it. Check it really exists on npm and is
  maintained, because agents hallucinate package names.
- Install with `npm install <pkg>` and commit the lockfile. Use `npm ci` everywhere else.
- GitHub Actions stay pinned to full commit SHAs.
