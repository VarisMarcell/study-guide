# ADR-002: How study-guide content is stored

- **Status:** Proposed (accepted when this PR is approved by a classmate)
- **Date:** 2026-12-10
- **Epic:** #2 Content format & site shell · **Story:** #40
- **Builds on:** ADR-001 tech stack (#12): Vite + React + TypeScript, static files on GitHub Pages

## Context

We are building a study guide for the Introduction through Chapter 11. Each chapter
needs explanations, 2 animations, 15 practice problems and 20 flash cards, which comes
to about 600 content items. Eight people, each with their own agent, will write that
content in parallel over a few hours.

The epics are split **by feature**, not by chapter. Flash cards (#6), practice problems
(#5), explanations (#3) and animations (#4) each have one owner whose stories go chapter
by chapter. So on any given chapter, up to four people are editing at once.

Constraints:

- **Static only.** GitHub Pages serves files. There is no server or database, so content
  has to be bundled at build time.
- **Parallel edits without merge conflicts.** Two people adding content to the same
  chapter must not touch the same file.
- **Mistakes caught by CI, not by readers.** A missing answer explanation or a chapter tag
  with a typo should fail the build.
- **Search and filter need everything tagged.** Search (#7) has to find any item and
  filter it by chapter.
- **Agents must get it right on the first try.** The format has to be simple enough that
  one example in `docs/CONTENT.md` is all an agent needs.

## Decision

### 1. Content is TypeScript data files, one per chapter per content type

```
src/content/
  types.ts            # shared types (story #41)
  index.ts            # registers every chapter, in book order (story #42)
  api.ts              # the only way features read content (story #43)
  chapters/
    intro/
      meta.ts         # chapter number, title, sections
      explanations.ts # owned by epic #3
      animations.ts   # owned by epic #4
      problems.ts     # owned by epic #5
      flashcards.ts   # owned by epic #6
    ch01/ … ch11/     # same five files
src/animations/
  ch05/OutboxFlow.tsx # animation components, loaded lazily by animations.ts
```

A story for "Ch 5 flash cards" only ever edits `chapters/ch05/flashcards.ts`. No two
epics share a file, and nobody edits `index.ts` after the stubs are created (#42).

### 2. Chapter and section IDs

- `ChapterId` is the union type `'intro' | 'ch01' | … | 'ch11'`.
- Each chapter's `meta.ts` lists its sections. A section `id` is a short kebab-case slug
  of the topic, such as `idempotency-keys`. It can also carry the book's section number
  in `bookRef`.
- The starting section lists come from the topics in Lab5.pdf ("Cover at least").
  Content owners can add sections to `meta.ts` when the book has more.

```ts
// src/content/chapters/ch05/meta.ts
export const meta: ChapterMeta = {
  id: 'ch05',
  number: 5,
  title: 'Exactly Once',
  sections: [
    { id: 'races', title: 'Races' },
    { id: 'at-least-once', title: 'At-least-once delivery' },
    { id: 'idempotency-keys', title: 'Idempotency keys' },
    { id: 'optimistic-concurrency', title: 'Optimistic concurrency' },
    { id: 'outbox', title: 'The outbox' },
  ],
}
```

### 3. Every item has an ID, a chapter, a section and an optional book reference

Every content item shares these fields:

| Field     | Type        | Rule                                                                 |
| --------- | ----------- | -------------------------------------------------------------------- |
| `id`      | `string`    | `<chapter>-<type>-<nn>`, e.g. `ch05-fc-07`. Unique and never reused. |
| `chapter` | `ChapterId` | Must match the folder it lives in                                    |
| `section` | `string`    | Must be a section `id` in that chapter's `meta.ts`                   |
| `bookRef` | `string?`   | Where in the book this was checked, e.g. `§5.3` or `p. 112`          |

The type codes are `ex` (explanation), `an` (animation), `pp` (practice problem) and
`fc` (flash card).

### 4. The content types

```ts
interface Explanation extends ContentItem {
  title: string
  body: string // Markdown: paragraphs, lists, **bold**, `code`, links
}

interface PracticeProblem extends ContentItem {
  kind: 'multiple-choice' // the only kind for now; new kinds can be added later
  prompt: string // Markdown
  choices: {
    text: string
    correct: boolean
    feedback: string // required: why this choice is right or wrong
  }[] // 2–5 choices, exactly one correct
}

interface FlashCard extends ContentItem {
  front: string // a term or question
  back: string // Markdown answer, kept short
}

interface AnimationEntry extends ContentItem {
  title: string
  description: string // text alternative: what the animation shows (#27)
  load: () => Promise<{ default: React.ComponentType }> // lazy import
}
```

- **Feedback is required on every choice.** The lab requires "feedback on every
  answer", so the types make it impossible to leave out.
- **Explanations are Markdown strings,** rendered by one shared component. That keeps
  writing easy for people and agents while keeping the formatting consistent.
- **Animations are code, not data.** The entry holds the metadata and a lazy `import()`,
  so the animation code only downloads when its chapter page opens.

### 5. Examples

These only illustrate the shape. The wording and `bookRef` have not been checked against
the book.

```ts
// src/content/chapters/ch05/flashcards.ts
export const flashcards: FlashCard[] = [
  {
    id: 'ch05-fc-01',
    chapter: 'ch05',
    section: 'idempotency-keys',
    bookRef: '§5.3',
    front: 'What is an idempotency key?',
    back: 'A client-chosen ID sent with a request so the server can recognize a retry and return the first result instead of doing the work twice.',
  },
]

// src/content/chapters/ch05/problems.ts
export const problems: PracticeProblem[] = [
  {
    id: 'ch05-pp-01',
    chapter: 'ch05',
    section: 'at-least-once',
    kind: 'multiple-choice',
    prompt: 'A queue guarantees at-least-once delivery. What must the consumer assume?',
    choices: [
      {
        text: 'Each message arrives exactly once',
        correct: false,
        feedback:
          'At-least-once allows duplicates. Only the consumer can make processing exactly-once.',
      },
      {
        text: 'A message may arrive more than once',
        correct: true,
        feedback:
          'Right. Retries after a lost ack cause duplicates, so handlers must be idempotent.',
      },
    ],
  },
]
```

### 6. Features read content only through `api.ts`

Pages, search, practice and flash cards import from `src/content/api.ts` (#43), never
from chapter files directly. That way the storage format can change without touching
feature code.

### 7. CI checks content

A Vitest check (#44) enforces the rules the type system can't, such as unique IDs,
`section` existing in `meta.ts`, `chapter` matching the folder and exactly one correct
choice. It also prints per-chapter counts against the targets (2 animations, 15
problems, 20 flash cards). Missing counts are warnings, not failures, so partial work
can merge during the build rounds.

## Consequences

**Good**

- Content owners never conflict with each other: one file per chapter per type.
- Type errors and the content check catch most mistakes before review.
- Everything is bundled into static JS, which fits GitHub Pages.
- Search gets every item, with chapter and section tags, from `getAllItems()`.

**Bad / accepted trade-offs**

- Writers edit TypeScript, not plain prose. We accept this because agents do most of the
  writing, and the types give them immediate feedback.
- About 600 items ship in the JS bundle. Text this size is small (well under 1 MB), and
  only animation code is loaded lazily.
- Explanations need a Markdown renderer, which means one dependency to add in ADR-001
  (e.g. `react-markdown`).
- Changing a section `id` after content uses it means updating that content too. Choose
  section slugs early and don't rename them.

## Alternatives considered

| Option                                             | Why not                                                                                                                                                      |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **One file per chapter** holding all content types | Up to four epic owners would edit the same file at once, causing constant merge conflicts.                                                                   |
| **One big JSON file**                              | Every PR touches it, so conflicts are guaranteed.                                                                                                            |
| **JSON per chapter per type**                      | No types at build time and no comments. Animations would need a separate registry keyed by string. A TS file gives the same layout with compile-time checks. |
| **Markdown + front matter**                        | Good for explanations, but problems and cards are structured data. It also needs an extra loader plugin and still needs schema validation.                   |
| **Headless CMS / database**                        | Pages can't run a backend, and it adds accounts and secrets for a three-hour build.                                                                          |
