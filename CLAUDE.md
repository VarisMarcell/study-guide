# CLAUDE.md

An interactive study guide for CPTR-495 (Introduction through Chapter 11), built by the
whole class with AI agents and hosted on GitHub Pages:
https://varismarcell.github.io/study-guide/. The lab brief is `Lab5.pdf`.

## Stack

Decided in `docs/adr/001-tech-stack.md`. Don't change it without a new ADR.

- **Vite + React + TypeScript** (strict), **npm** with `package-lock.json` committed
- **React Router** with **hash routing** (`createHashRouter`)
- **Vitest** + React Testing Library, **ESLint** (`jsx-a11y`, `react-hooks`) + **Prettier**
- Animations: **CSS keyframes + inline SVG**, driven by React state

## Commands

```sh
npm ci              # install exactly what the lockfile says
npm run dev         # local dev server
npm test            # Vitest, run once
npm run lint        # ESLint
npm run format      # Prettier
npm run build       # type-check + build static site into dist/
```

CI (`.github/workflows/ci.yml`) runs install, test and build on every PR, and deploys
`main` to Pages. Run `npm test`, `npm run lint` and `npm run build` before opening a PR.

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
  main.tsx, App.tsx        app entry
  router.tsx, routes.tsx   the one route config; add new routes here
  pages/                   one component per route
  components/              shared UI
  animations/chNN/         animation components, lazily loaded
  content/                 all study content (see below)
tests/                     Vitest tests
docs/adr/                  architecture decision records
.github/                   CI workflow and issue templates
```

## Content

Stored as described in `docs/adr/002-content-format.md`:

- One TypeScript file per chapter per type, in `src/content/chapters/<intro|ch01..ch11>/`
  (`meta.ts`, `explanations.ts`, `animations.ts`, `problems.ts`, `flashcards.ts`).
- Every item has `id` (`ch05-fc-07`), `chapter`, `section` (an id from that chapter's
  `meta.ts`) and `bookRef` where you checked it.
- Every practice-problem choice needs `feedback`. Exactly one choice is correct.
- Features read content only through `src/content/api.ts`, never from chapter files.
- **Check content against the book.** Don't invent facts, numbers or quotes. If you can't
  verify something, leave it out and say so in the PR.

## Ground rules

**Static files only.** Pages has no server, so:

- no backend, database, server-side rendering or runtime API keys
- link with `<Link>` / `useNavigate`, never raw `href="/..."`
- keep `base: '/study-guide/'` in `vite.config.ts`

**Workflow**

- Every change starts from a **story** issue with acceptance criteria.
- Branch name: `story/<issue#>-short-slug`. Never push to `main`, which is protected:
  a PR, 1 approval from someone else, and a green `Build and test` check.
- Plan before writing code. Keep PRs small, one story each, and put `Closes #<n>` in the
  description.
- Only touch the files your story owns. Don't reformat or refactor other people's files.
- Never commit secrets, `.env` files, `node_modules/` or `dist/`.

**Accessibility (WCAG 2.2 AA)**

- Everything works with only a keyboard, with visible focus, and with a screen reader.
- Images and animations have text alternatives. Text meets AA contrast.
- Animations have play/pause and respect `prefers-reduced-motion`.
- Phones: no sideways scrolling, and tap targets at least 24×24 px (aim for 44).

**Dependencies (Chapter 11)**

- Don't add a package unless the story needs it. Check it really exists on npm and is
  maintained, because agents hallucinate package names.
- Install with `npm install <pkg>` and commit the lockfile. Use `npm ci` everywhere else.
- GitHub Actions stay pinned to full commit SHAs.
