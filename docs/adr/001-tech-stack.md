# ADR-001: Tech stack

- **Status:** Proposed (accepted once this PR is approved by a classmate)
- **Date:** 2026-12-10
- **Epic:** #11 · **Story:** #12

## Context

The study guide is built by many people and many coding agents at once. GitHub Pages
only serves static files, so the whole site must build to plain HTML, CSS and JS. We
need one stack so every agent builds the same way, the site works on a phone, and
features (chapters, practice problems, flash cards, search, 24 animations) can be added
in parallel without stepping on each other.

## Decision

| Concern         | Choice                                                                                 |
| --------------- | -------------------------------------------------------------------------------------- |
| Build tool      | **Vite**                                                                               |
| UI framework    | **React**                                                                              |
| Language        | **TypeScript** (strict mode)                                                           |
| Routing         | **React Router** with **hash routing** (`createHashRouter`)                            |
| Package manager | **npm**, with `package-lock.json` committed                                            |
| Tests           | **Vitest** + React Testing Library                                                     |
| Lint / format   | **ESLint** (with `eslint-plugin-react-hooks`, `eslint-plugin-jsx-a11y`) + **Prettier** |
| Animations      | **CSS keyframes and SVG**, driven by React state; a library only if needed             |
| Hosting         | GitHub Pages, served from `/study-guide/` (Vite `base: '/study-guide/'`)               |

### Why hash routing

GitHub Pages has no SPA fallback: it cannot be told to serve `index.html` for unknown
paths. With `BrowserRouter`, a URL like `/study-guide/chapter/3` works when you click to
it inside the app, but **refreshing it or opening it from a shared link returns a 404**,
because there is no `chapter/3/index.html` on the server.

With `createHashRouter`, the route lives after the `#`
(`/study-guide/#/chapter/3`). The browser never sends the hash to the server, so the
server always serves `index.html` and React Router picks the route from the hash. Deep
links and refreshes always work, with no server configuration and no tricks.

The cost is slightly uglier URLs (`#/`), which is acceptable for a study guide.

### Animation approach

Animations are built with **CSS keyframes and inline SVG**, with React state for
play/pause and step-through controls. This keeps the bundle small, works everywhere, and
makes `prefers-reduced-motion` easy to honor with a media query plus a shared
`usePrefersReducedMotion()` hook (story #18). Every animation must have play/pause
controls, a reduced-motion fallback, and a text alternative. A library (for example
Motion) is only added if an animation truly can't be done with CSS/SVG, and that
choice gets its own ADR.

## Alternatives considered

- **Plain HTML + JS (no framework).** Zero build step, but with ~12 chapters, practice
  problems, flash cards, search and 24 animations we would reinvent components,
  routing and state. Hard for many agents to keep consistent.
- **Astro.** Great for content sites and builds to static HTML, but the interactive
  parts (flash cards, practice problems, search, animations) would all be React islands
  anyway, adding a second mental model. Fewer classmates know it.
- **React Router `BrowserRouter` + a `404.html` redirect hack.** Gives clean URLs, but
  relies on copying `index.html` to `404.html` or a redirect script that rewrites the
  URL. Pages are served with a 404 status (bad for link checkers and crawlers), the
  redirect flashes, and the trick is easy for an agent to break. Hash routing has none
  of these problems.
- **Yarn / pnpm.** Fine tools, but npm ships with Node and needs no extra setup on
  anyone's machine or in CI.
- **Jest.** Works, but needs extra config for Vite/ESM/TypeScript; Vitest reuses the
  Vite config.

## Consequences

- All routes are defined in one route config file with `createHashRouter`; feature
  stories add routes there (story #14).
- Links inside the app must use React Router's `<Link>` / `useNavigate`, never raw
  `href="/..."` paths, so the hash and the `/study-guide/` base are handled for us.
- `npm run build` produces a static `dist/` that can be uploaded to GitHub Pages as-is.
- `npm run lint`, `npm test` and `npm run build` are the checks every PR must pass (CI
  in story #19).
- The stack is summarized in `CLAUDE.md` (story #20).
