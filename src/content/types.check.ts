/**
 * Compile-time checks for src/content/types.ts (#41).
 *
 * `npm run build` type-checks this file. Each `@ts-expect-error` line must
 * actually be an error, so if a type stops rejecting bad content, the build
 * fails. Nothing here is imported by the app, so it is never bundled.
 */
import type { FlashCard, PracticeProblem } from './types'

export const validProblem: PracticeProblem = {
  id: 'ch05-pp-01',
  chapter: 'ch05',
  section: 'at-least-once',
  kind: 'multiple-choice',
  prompt: 'Example prompt',
  choices: [
    { text: 'A', correct: true, feedback: 'Why A is right' },
    { text: 'B', correct: false, feedback: 'Why B is wrong' },
  ],
}

export const missingFeedback: PracticeProblem = {
  ...validProblem,
  choices: [
    { text: 'A', correct: true, feedback: 'Why A is right' },
    // @ts-expect-error every choice needs feedback
    { text: 'B', correct: false },
  ],
}

export const oneChoice: PracticeProblem = {
  ...validProblem,
  // @ts-expect-error a problem needs at least two choices
  choices: [{ text: 'A', correct: true, feedback: 'Only choice' }],
}

export const badChapter: FlashCard = {
  id: 'ch5-fc-01',
  // @ts-expect-error chapter ids are 'intro' or 'ch01'–'ch11'
  chapter: 'ch5',
  section: 'idempotency-keys',
  front: 'Front',
  back: 'Back',
}

// @ts-expect-error every item needs a section
export const noSection: FlashCard = {
  id: 'ch05-fc-02',
  chapter: 'ch05',
  front: 'Front',
  back: 'Back',
}
