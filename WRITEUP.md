# Lab 5 write-up: building the study guide as a team with AI

CPTR-495, Fall 2026. Repo: https://github.com/VarisMarcell/study-guide. Live site:
https://varismarcell.github.io/study-guide/

This is one shared write-up. The first draft was built from the repo's own history: pull
requests, reviews, CI runs and issues. Every example links to where it happened. Sections
marked **Add yours** are for each teammate to fill in from their own part of the work.

## 1. What was hard about building this as a team with AI?

### Agents stepped on each other through `main`, not through files

We planned to avoid conflicts. ADR-002 ([#103](https://github.com/VarisMarcell/study-guide/pull/103))
puts every chapter's content in its own file per content type, because "up to four people
work on each chapter at once". Most of the trouble came from somewhere else: PRs that were
each green on their own and broke `main` together.

- **The format check that turned `main` red.** [#94](https://github.com/VarisMarcell/study-guide/pull/94)
  added `npm run format:check` to CI. ADR-002 ([#103](https://github.com/VarisMarcell/study-guide/pull/103))
  merged two minutes later. Its green check had run against the older `main`, before the
  format check existed, so the ADR was never formatted. After that, every open PR failed
  `Check formatting` on a file it never touched. We needed a hotfix
  ([#126](https://github.com/VarisMarcell/study-guide/pull/126)). Then we had to close and
  reopen [#104](https://github.com/VarisMarcell/study-guide/pull/104),
  [#124](https://github.com/VarisMarcell/study-guide/pull/124) and
  [#127](https://github.com/VarisMarcell/study-guide/pull/127) to rerun CI. #124 needed a
  second rerun, because the first one ran before GitHub refreshed the merge commit.
- **A test that worked until another PR changed the test runner.**
  [#123](https://github.com/VarisMarcell/study-guide/pull/123) added `button.test.tsx`,
  which reads its CSS with `new URL(…, import.meta.url)`. That works in Node.
  [#128](https://github.com/VarisMarcell/study-guide/pull/128) switched `*.test.tsx` files
  to jsdom, where Vite rewrites that URL to `http://`. Someone saw the problem coming and
  opened [#140](https://github.com/VarisMarcell/study-guide/pull/140) ("Merge this before
  #128"), but #128 merged first. The `Build and test` runs on `main` for #128 and
  [#127](https://github.com/VarisMarcell/study-guide/pull/127) both failed with
  `The URL must be of scheme file`. #127's `focus.test.tsx` used the same pattern, so it
  broke the same way, and so did `reflow.test.tsx` from
  [#132](https://github.com/VarisMarcell/study-guide/pull/132), which merged after #140
  was opened. `main` stayed red for about seven minutes and five merges ([#128's
  run](https://github.com/VarisMarcell/study-guide/actions/runs/48685571970) through
  [#139's](https://github.com/VarisMarcell/study-guide/actions/runs/48686202798)) until
  #140, extended to cover all three files, turned it green
  ([run](https://github.com/VarisMarcell/study-guide/actions/runs/48686468856)). Then the
  same fix landed twice: [#152](https://github.com/VarisMarcell/study-guide/pull/152),
  opened by another agent for `reflow.test.tsx` alone, merged six minutes later and
  rewrote a file #140 had already fixed. No single agent could see any of this, because
  each one only looked at its own branch.
- **Stacked PRs went stale.** [#78](https://github.com/VarisMarcell/study-guide/pull/78)
  (router) and [#94](https://github.com/VarisMarcell/study-guide/pull/94) (lint) were
  stacked on the Vite setup branch. That branch then gained the Vitest script, so both got
  merge conflicts. GitHub skips CI on a PR that can't merge, so for a while those PRs had
  no check at all, and nothing told us. Epic #1 posted the same rebase checklist on both:
  keep the test script, regenerate the lockfile instead of hand-merging it, and run
  `npm ci && npm test && npm run build`. Both merged green after the rebase. Later stacks
  went more smoothly because their bases merged first: the content format chain
  [#104](https://github.com/VarisMarcell/study-guide/pull/104) →
  [#112](https://github.com/VarisMarcell/study-guide/pull/112) →
  [#120](https://github.com/VarisMarcell/study-guide/pull/120) →
  [#122](https://github.com/VarisMarcell/study-guide/pull/122) merged in order within
  three minutes.
- **Our own rules caught us.** [#97](https://github.com/VarisMarcell/study-guide/pull/97)
  closed itself when its branch was renamed to fit the `story/<issue#>-slug` rule in
  `CLAUDE.md`, and it had to be reopened as #103.
- **A cancelled run hid a break, and an unrelated PR took the blame.** At its peak the
  class merged several PRs a minute, faster than CI could keep up with. GitHub keeps only
  one waiting run per branch, so each new merge replaced the one before it: 28 of the 95
  runs on `main` were cancelled, and those merge commits were never tested on their own.
  One of them was [#164](https://github.com/VarisMarcell/study-guide/pull/164), the last
  flash-card PR. It made every chapter 20/20, which broke a home page test that expected
  some chapter to still show 0/20. Its run was
  [cancelled](https://github.com/VarisMarcell/study-guide/actions/runs/48688544984), so
  the failure first appeared a minute later on
  [#167](https://github.com/VarisMarcell/study-guide/pull/167)'s run
  ([failure](https://github.com/VarisMarcell/study-guide/actions/runs/48688572120)), a
  screen-reader announcer that had nothing to do with flash cards. Reviewers of the next
  content PRs, such as [#171](https://github.com/VarisMarcell/study-guide/pull/171) and
  [#172](https://github.com/VarisMarcell/study-guide/pull/172), had to explain in their
  approvals that the red check wasn't theirs.
- **Three agents went to fix the same test.**
  [#174](https://github.com/VarisMarcell/study-guide/pull/174) fixed it in passing, inside
  an animation PR, and merged first (01:19).
  [#175](https://github.com/VarisMarcell/study-guide/issues/175) became
  [#188](https://github.com/VarisMarcell/study-guide/pull/188), which replaced the same
  test five minutes later. A third story,
  [#190](https://github.com/VarisMarcell/study-guide/issues/190), was opened for the same
  break and closed as a duplicate. Each agent saw `main` red and fixed it from its own
  branch, and none of them could see that the others were doing the same.

### Agents picked dependency versions that didn't fit together

- The Vite template came with TypeScript 7.0, but `typescript-eslint` only supports
  TypeScript below 6.1. [#94](https://github.com/VarisMarcell/study-guide/pull/94) pinned
  TypeScript to `~6.0.3` and kept ESLint on 9, because `jsx-a11y` doesn't support ESLint 10
  yet.
- [#128](https://github.com/VarisMarcell/study-guide/pull/128) added `jsdom` 31. The
  review found that it breaks every component test on Node below 22.22.2. CI was green
  only because it runs Node 24. The reviewer suggested jsdom 29 or a declared `engines`
  field, but #128 merged with jsdom 31.0.1 and no `engines` field, and it was never
  settled. At the end of the day `package.json` still pins jsdom 31.0.1 with no `engines`
  field and no `.nvmrc`, so the component tests only run on Node 22.22.2 or newer, and
  nothing tells a teammate on an older Node why they fail.
- The same review noticed that npm on Windows dropped 30 `libc` lines from the lockfile.
  That causes harmless churn that keeps coming back between Windows and Mac/Linux
  installs.

### Where agents got the book wrong

Less often than we feared in what merged, and more in the outline than in the facts. For
this section we checked every number in the merged explanations, practice problems, flash
cards and animation descriptions against the text of its chapter PDF in `docs/book/`. 43
numbers didn't appear word for word, and every one of them was arithmetic on the book's
figures (0.67 × 1.3 ≈ 0.87), a made-up worked example (a student ID, a log position), or
came from an endnote or figure. None contradicted the book. These are the cases we could
find and link:

- **Our chapter outline came from the lab brief, not the book.** The stub files
  ([#112](https://github.com/VarisMarcell/study-guide/pull/112)) took each chapter's
  sections from the topic list in `Lab5.pdf`, because the book wasn't in the repo yet:
  `docs/book/` merged about twenty minutes later
  ([#146](https://github.com/VarisMarcell/study-guide/pull/146)). The outline missed whole
  headed parts of the book, such as Chapter 2's "Auditing the Window" and "Spending Tokens
  Well", Chapter 4's permission rules and evals, and the incident each of Chapters 5 and
  9–11 opens with. The explanations author's second pass, which re-read each PDF claim by
  claim, caught it, and
  [#201](https://github.com/VarisMarcell/study-guide/pull/201) added the 19 missing
  sections without renaming any existing ones.
- **A section named after a term the book never uses.** Chapter 5's
  `optimistic-concurrency` section comes from the brief; the word "optimistic" doesn't
  appear in `ch05.pdf`. #201 flagged it for reviewers and filled the section with what the
  book does cover there: conditional updates, leases and fencing tokens.
- **Feedback that claimed something the book doesn't say.** The Chapter 6 practice
  problems author reports that the feedback on one wrong choice in `ch06-pp-08` "made a
  claim the book doesn't support" and was replaced before the PR opened
  ([#206](https://github.com/VarisMarcell/study-guide/pull/206)). The branch was one
  commit, so the original wording isn't in the history. We can only confirm that the
  version that merged matches the book (pp. 123–124, Figure 6.12: a stopped computer keeps
  its name and disk, so the drill passes). This one is as reported, not independently
  checked.
- **Near miss: the PDF's own text was wrong.** Extracting text from the PDF splits table
  cells, so Table 1.1 gives Sonnet 5's $10.00 output price as `$1` and `0.00`. The
  Chapter 1 problems author noticed the table was scrambled and used only prices stated in
  the running text ([#138](https://github.com/VarisMarcell/study-guide/pull/138)). The
  Chapter 1 animations did use Table 1.1, and their $2 input and $10 output for Sonnet 5
  are right ([#147](https://github.com/VarisMarcell/study-guide/pull/147)).

The pattern: the agents rarely invented facts once they had the chapter in front of them.
The mistakes came from what they were given instead of the book, a brief's topic list or
a garbled extraction, and a second pass against the PDF is what caught them.

### Add yours

<!-- Other things that were hard for you. Link the issue/PR. -->

## 2. How did you review code that none of you wrote?

Honestly, review was uneven.

- **Most approvals came from one person and said very little.** Of the 22 merged PRs,
  16 were approved by the same reviewer, usually with a one-line "lgtm". The first PR
  ([#10](https://github.com/VarisMarcell/study-guide/pull/10), the CI workflow) merged
  before branch protection was on, with no review. Some of those approvals were later
  dismissed and given again after a fix, for example
  [#69](https://github.com/VarisMarcell/study-guide/pull/69) ("now its fixed :D").
- **The best review checked the code, not the description.** On
  [#128](https://github.com/VarisMarcell/study-guide/pull/128), TheIceMan2002 checked out
  the branch and ran it on Node 22.14. They found the jsdom break that CI couldn't show,
  confirmed that jsdom 29 passes all 82 tests, and left the approval for after the fix.
  This was the only review that found a real bug. A one-line approval merged the PR before
  that point was settled, which is the weak spot we saw most often.
- **We leaned on machines to check what we couldn't read line by line.** These checks
  helped:
  - CI runs lint, the Prettier check, tests and the build on every PR
    ([#19](https://github.com/VarisMarcell/study-guide/issues/19)).
  - A content check and coverage report fails a PR on bad content tags
    ([#122](https://github.com/VarisMarcell/study-guide/pull/122)).
  - Type-level tests in `src/content/types.check.ts`
    ([#104](https://github.com/VarisMarcell/study-guide/pull/104)) make the build fail if a
    content type ever stops rejecting, for example, a practice-problem choice without
    feedback.
  - A contrast test checks the color palette against WCAG AA
    ([#101](https://github.com/VarisMarcell/study-guide/pull/101)).
  - The focus test fails if any CSS under `src/` sets `outline: none`
    ([#127](https://github.com/VarisMarcell/study-guide/pull/127)).
- **The agents' PR descriptions did a lot of the work.** Most PRs say what changed, why,
  and how it was checked ("Verified", "How I tested"). That told a reviewer where to look.
  It also meant we were sometimes trusting the agent's own report instead of checking for
  ourselves.
- **We used an agent to fix things during review.** On
  [#127](https://github.com/VarisMarcell/study-guide/pull/127), we asked GitHub Copilot to
  resolve the merge conflicts. It merged `main` into the branch and reported that tests,
  lint and the build passed.

### Add yours

<!-- How did you review PRs in your area? What did you actually run or check? -->

## 3. How was this different from the way you usually build software?

What the repo shows:

- **Setting up the process came before the code.** The first stories were the repo,
  branch protection, CI, issue templates, the board and `CLAUDE.md` (epic #1, issues
  #70–#77). Then came two ADRs
  ([001](https://github.com/VarisMarcell/study-guide/pull/66),
  [002](https://github.com/VarisMarcell/study-guide/pull/103)). Only after that did anyone
  build features. With eight agents writing at once, the written rules were the only thing
  keeping them consistent.
- **Writing the code was cheap, so the work moved to planning and checking.** Issues and
  PRs passed #140 in one class. As the lab brief says, AI makes problems and
  flash cards cheap to write, and the real work is checking them against the book.
- **Integration was the bottleneck.** In a solo project you merge when you're done. Here,
  the order PRs merged in mattered as much as whether each one was correct (see #103 → #126
  and #128 → #140 above).

### Add yours

<!-- Each teammate: a sentence or two in your own words. -->
