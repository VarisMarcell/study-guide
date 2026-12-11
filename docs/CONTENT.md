# Adding content

How to add explanations, practice problems, flash cards and animations to the study guide.
The format itself is decided in [ADR-002](adr/002-content-format.md). This page is the
how-to.

## 1. Find your file

Every chapter has a folder with one file per content type. **Edit only the file your story
owns.** You never need to edit `src/content/index.ts` or another chapter's files.

```
src/content/chapters/
  intro/  ch01/  …  ch11/
    meta.ts           # chapter title and its sections (section ids live here)
    explanations.ts   # epic #3
    animations.ts     # epic #4 (the components go in src/animations/chNN/)
    problems.ts       # epic #5
    flashcards.ts     # epic #6
```

Targets per chapter (from Lab5.pdf): **2 animations, 15 problems, 20 flash cards**, and
explanations for every major topic.

## 2. Fields every item needs

| Field     | Example        | Rule                                                                                |
| --------- | -------------- | ----------------------------------------------------------------------------------- |
| `id`      | `'ch05-fc-07'` | `<chapter>-<type>-<nn>`. Types: `ex`, `an`, `pp`, `fc`. Unique, never reused.       |
| `chapter` | `'ch05'`       | Must match the folder the file is in.                                               |
| `section` | `'outbox'`     | Must be a section `id` from that chapter's `meta.ts`.                               |
| `bookRef` | `'§5.3'`       | Optional, but add it: where in the book you checked this. Reviewers will look here. |

Number ids in order (`-01`, `-02`, …). If two people add items to the same file, the second
to merge renumbers. The content check catches duplicates.

**Need a section that isn't in `meta.ts`?** Add it there in the same PR: a short kebab-case
`id` and a `title`. Never rename an existing section id, because other content may already
use it.

## 3. Examples

> These examples show the **format only**. Their wording and `bookRef`s were not checked
> against the book. Don't copy them as content.

### Explanation (`explanations.ts`)

```ts
import type { Explanation } from '../../types'

export const explanations: Explanation[] = [
  {
    id: 'ch05-ex-01',
    chapter: 'ch05',
    section: 'idempotency-keys',
    bookRef: '§5.3',
    title: 'What an idempotency key is',
    body: `A **client-chosen** ID sent with a request so the server can recognize a retry.

- The server stores the key with the result of the first request.
- A retry with the same key gets that stored result instead of doing the work again.`,
  },
]
```

`body` is Markdown, but **only this subset**: paragraphs (separate them with a blank line),
`- ` or `1. ` lists, `**bold**`, `` `code` `` and `[links](https://…)`. Anything else shows
as plain text. Write in your own words. Don't paste from the book.

### Practice problem (`problems.ts`)

```ts
import type { PracticeProblem } from '../../types'

export const problems: PracticeProblem[] = [
  {
    id: 'ch05-pp-01',
    chapter: 'ch05',
    section: 'at-least-once',
    bookRef: '§5.2',
    kind: 'multiple-choice',
    prompt: 'A queue guarantees at-least-once delivery. What must the consumer assume?',
    choices: [
      {
        text: 'Each message arrives exactly once',
        correct: false,
        feedback: 'At-least-once allows duplicates, so the consumer has to handle them.',
      },
      {
        text: 'A message may arrive more than once',
        correct: true,
        feedback: 'Right. A retry after a lost acknowledgement delivers the message again.',
      },
    ],
  },
]
```

- 2–5 choices, **exactly one** with `correct: true`.
- **Every choice needs `feedback`** explaining why it's right or wrong. The lab requires
  feedback on every answer.
- Make wrong choices plausible mistakes, not jokes.

### Flash card (`flashcards.ts`)

```ts
import type { FlashCard } from '../../types'

export const flashcards: FlashCard[] = [
  {
    id: 'ch05-fc-01',
    chapter: 'ch05',
    section: 'idempotency-keys',
    bookRef: '§5.3',
    front: 'What is an idempotency key?',
    back: 'A client-chosen ID sent with a request so the server can recognize a retry and return the first result.',
  },
]
```

Keep the `back` short, one or two sentences. `back` uses the same Markdown subset as
explanations.

### Animation (`animations.ts` + a component)

1. **Build the component** in `src/animations/chNN/YourAnimation.tsx` using the shared
   `AnimationFrame` (#18). Copy `src/animations/example/RequestResponse.tsx`: CSS keyframes
   on inline SVG, with play/pause, reduced motion and the text alternative handled for you.
2. **Register it** in that chapter's `animations.ts`:

```ts
import type { AnimationEntry } from '../../types'

export const animations: AnimationEntry[] = [
  {
    id: 'ch05-an-01',
    chapter: 'ch05',
    section: 'outbox',
    bookRef: '§5.5',
    title: 'The outbox relay',
    description:
      'The service writes the order and an outbox row in one transaction. A relay then reads the outbox row and publishes the event.',
    load: () => import('../../../animations/ch05/OutboxRelay'),
  },
]
```

- `description` is the **text alternative**. Someone who can't see the animation should
  learn the same thing from it. It's also shown while the animation loads.
- `load` is a lazy `import()`, so the animation's code only downloads when its chapter page
  opens. The chapter page puts it under its `section` automatically.

## 4. Check it against the book

AI makes content cheap to write. **The real work is checking it.** Before opening a PR:

- [ ] Every fact, number and definition matches the book. Put where you checked it in
      `bookRef`.
- [ ] No invented quotes, statistics or examples presented as the book's.
- [ ] If you couldn't verify something, **leave it out** and say so in the PR description.
- [ ] Wrong answer choices are actually wrong, and the feedback says why.

Reviewers: check a sample of items against the book using their `bookRef`, not just the
code.

## 5. Run the checks locally

```sh
npm test          # includes the content check
npm run lint
npm run format    # fixes formatting; CI runs format:check
npm run build     # type-checks content: a missing field or bad chapter id fails here
```

The **content check** (`tests/content-check.test.ts`, #44) fails on broken content with a
message naming the file and item, for example:

```
ch05/flashcards.ts: ch05-fc-07: section 'outboxx' is not in ch05/meta.ts (sections: races, at-least-once, …)
```

It checks id format and uniqueness, `chapter` and `section`, exactly one correct choice,
feedback on every choice, and that nothing is blank. After the tests it prints a coverage
table. **Being below a target is a warning, not a failure**, so you can merge partial work:

```
chapter  explanations  animations  problems  flashcards
ch05     3             1/2         15/15     8/20
```

## 6. Open the PR

- Branch `story/<issue#>-short-slug`, one story per PR, with `Closes #<n>` in the description.
- Say which items you checked against the book and anything you left out.
