# Usability test: study guide (story #187)

We watch classmates use the live site for real study tasks, write down where they get stuck,
and file what we find as stories under the UI/UX epic (#176). The goal is to fix what students
actually hit, not what we guess at.

- **Site:** https://varismarcell.github.io/study-guide/ (the deployed `main`)
- **Who:** at least 3 people who didn't build the feature being tested. At least one uses a
  **phone**, and at least one uses **only the keyboard** (no mouse or trackpad).
- **Time:** about 15 minutes each.
- **Roles:** one facilitator reads the script and stays quiet; one note-taker writes down what
  happens. With only two of you, the facilitator can take notes too.

## Before each session

1. Clear the site's saved progress so everyone starts fresh: open the site, go to Practice and
   use **Reset my progress** at the bottom of the page, or use a private browser window.
2. Open the home page, and leave the browser at that page.
3. Read the participant the introduction below, word for word.

## Introduction (read aloud)

> Thanks for helping. We're testing the study guide, not you: if something is hard, that's
> the site's fault, and it's exactly what we want to find. Please think out loud as you go:
> say what you're looking for, what you expect to happen, and anything that surprises you.
> I'll read you a few tasks. I can't help while you work on them, but you can stop at any
> time. We won't write down your name.

## Tasks

Read each task aloud, then say nothing until they finish or give up. If they're stuck for more
than about two minutes, note it, then move on to the next task.

| #   | Task (read aloud)                                                                                                                    | Done when                                                                                     | Watch for                                                                                                                                                  |
| --- | ------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | "You have a quiz on Chapter 5 tomorrow. Find the part of Chapter 5 that explains **idempotency keys** and read the first paragraph." | The idempotency keys section is on screen.                                                    | Do they find the chapter from Home or the menu? Do they use "On this page" or scroll? Do they try Search?                                                  |
| 2   | "Practice the Chapter 5 problems until you get your score. You don't have to answer every one."                                      | The score summary is showing.                                                                 | Do they find Practice and the chapter filter? Do they realise **Finish** only appears on the last problem? Do they understand the feedback after checking? |
| 3   | "Go back over the problems you got wrong."                                                                                           | They've used **Retry missed problems** or **Go to problem N**. (If they got all right, skip.) | Do they understand that only the first answer counts? Is "Missed" vs "Not answered" clear?                                                                 |
| 4   | "Study the Chapter 5 flash cards. Mark a few you don't know yet, then study only those."                                             | The deck shows only cards marked "Still learning".                                            | Do they find "Show answer"? Do they notice "Got it" / "Still learning"? Do they find the "still learning" filter?                                          |

## After the tasks (ask aloud)

1. What was the most confusing part?
2. Was there anything you expected the site to do that it didn't?
3. Would you use this to study for a real exam? Why or why not?

## What to record

For each task, note:

- **Result:** done without help, done with trouble, or gave up.
- **Time:** roughly how long it took.
- **What happened:** where they clicked or tabbed, what they said, where they hesitated. Quote
  their words when you can.
- **Device:** phone or computer; mouse, touch or keyboard only; browser.

**No names or personal details**, in notes or in this document. Call people P1, P2, P3.

## Severity

| Severity     | Meaning                                                      |
| ------------ | ------------------------------------------------------------ |
| **Blocker**  | Someone couldn't finish a task.                              |
| **Major**    | They finished, but with real trouble or a wrong first guess. |
| **Minor**    | A short hesitation or a small annoyance.                     |
| **Positive** | Something that worked well: keep it.                         |

## Findings

Fill this in after the sessions. One row per problem, however many people hit it.

### Participants

| ID  | Device and input | Browser | Date |
| --- | ---------------- | ------- | ---- |
| P1  |                  |         |      |
| P2  |                  |         |      |
| P3  |                  |         |      |

### Results by task

| Task              | P1  | P2  | P3  |
| ----------------- | --- | --- | --- |
| 1. Find a section |     |     |     |
| 2. Practice       |     |     |     |
| 3. Review misses  |     |     |     |
| 4. Flash cards    |     |     |     |

Use ✓ done, ~ done with trouble, ✗ gave up.

### Problems found

| #   | What happened | Task | How many people | Severity | Story |
| --- | ------------- | ---- | --------------- | -------- | ----- |
| 1   |               |      |                 |          |       |

### What worked well

-

## After the test

1. File each Blocker, Major and repeated Minor problem as a **story** under epic #176, using
   the story template. Put what you saw (and how many people hit it) in the story, and link it
   in the **Story** column above. If an open story already covers it, link that one instead.
2. Open a PR with this document filled in. The PR changes only this file, and says
   `Closes #187`.
