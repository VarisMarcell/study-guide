import { afterAll, describe, expect, it } from 'vitest'
import { getChapters } from '../src/content/api'
import type { Chapter, PracticeProblem } from '../src/content/types'
import { coverage, coverageGaps, validateContent } from '../src/content/validate'

/**
 * The content check (#44). Runs in CI on every PR.
 * - Broken content (bad ids, unknown sections, missing feedback…) FAILS.
 * - Missing counts (fewer than 15 problems…) are WARNINGS, so partial work
 *   can merge during the build rounds.
 */
describe('content check', () => {
  it('all content follows the rules in ADR-002', () => {
    const errors = validateContent(getChapters())
    expect(errors, `\n${errors.join('\n')}\n`).toEqual([])
  })

  afterAll(() => {
    // Written straight to stdout: Vitest hides console output from passing tests.
    const rows = coverage(getChapters())
    const lines = [
      '',
      'Content coverage (targets: 2 animations, 15 problems, 20 flash cards)',
      'chapter  explanations  animations  problems  flashcards',
      ...rows.map(
        (r) =>
          `${r.chapter.padEnd(9)}${String(r.explanations).padEnd(14)}` +
          `${r.animations.padEnd(12)}${r.problems.padEnd(10)}${r.flashcards}`,
      ),
    ]
    const gaps = coverageGaps(getChapters())
    lines.push(`${gaps.length} coverage gaps (warnings, not failures)`, '')
    process.stdout.write(lines.join('\n'))
  })
})

// --- The validator itself, against small fixtures -------------------------

function problem(overrides: Partial<PracticeProblem> = {}): PracticeProblem {
  return {
    id: 'ch05-pp-01',
    chapter: 'ch05',
    section: 'outbox',
    kind: 'multiple-choice',
    prompt: 'Prompt',
    choices: [
      { text: 'A', correct: true, feedback: 'Right because…' },
      { text: 'B', correct: false, feedback: 'Wrong because…' },
    ],
    ...overrides,
  }
}

function ch05(overrides: Partial<Chapter> = {}): Chapter {
  return {
    id: 'ch05',
    number: 5,
    title: 'Exactly Once',
    sections: [{ id: 'outbox', title: 'The outbox' }],
    explanations: [],
    animations: [],
    problems: [],
    flashcards: [],
    ...overrides,
  }
}

const card = {
  id: 'ch05-fc-01',
  chapter: 'ch05',
  section: 'outbox',
  front: 'F',
  back: 'B',
} as const

describe('validateContent', () => {
  it('accepts valid content', () => {
    expect(validateContent([ch05({ problems: [problem()], flashcards: [card] })])).toEqual([])
  })

  it('rejects duplicate ids', () => {
    const errors = validateContent([ch05({ flashcards: [card, { ...card }] })])
    expect(errors.join()).toMatch(/duplicate id/)
  })

  it('rejects ids that do not match the chapter and type', () => {
    const errors = validateContent([ch05({ flashcards: [{ ...card, id: 'ch05-pp-01' }] })])
    expect(errors.join()).toMatch(/id should look like ch05-fc-01/)
  })

  it('rejects a chapter tag that does not match the folder', () => {
    const errors = validateContent([
      ch05({ flashcards: [{ ...card, id: 'ch05-fc-01', chapter: 'ch06' }] }),
    ])
    expect(errors.join()).toMatch(/chapter is 'ch06'/)
  })

  it('rejects sections that are not in meta.ts', () => {
    const errors = validateContent([ch05({ flashcards: [{ ...card, section: 'outboxx' }] })])
    expect(errors.join()).toMatch(/section 'outboxx' is not in ch05\/meta.ts/)
  })

  it('requires exactly one correct choice', () => {
    const none = problem({
      choices: [
        { text: 'A', correct: false, feedback: 'x' },
        { text: 'B', correct: false, feedback: 'y' },
      ],
    })
    expect(validateContent([ch05({ problems: [none] })]).join()).toMatch(/exactly one correct/)
  })

  it('requires feedback on every choice', () => {
    const blank = problem({
      choices: [
        { text: 'A', correct: true, feedback: 'x' },
        { text: 'B', correct: false, feedback: '  ' },
      ],
    })
    expect(validateContent([ch05({ problems: [blank] })]).join()).toMatch(
      /choice 2 has no feedback/,
    )
  })

  it('requires a text description on animations', () => {
    const anim = {
      id: 'ch05-an-01',
      chapter: 'ch05',
      section: 'outbox',
      title: 'Outbox',
      description: '',
      load: async () => ({ default: () => null }),
    } as const
    expect(validateContent([ch05({ animations: [anim] })]).join()).toMatch(/text description/)
  })
})

describe('coverageGaps', () => {
  it('reports counts below the targets', () => {
    const gaps = coverageGaps([ch05({ problems: [problem()] })])
    expect(gaps).toContain('ch05: 1/15 problems')
    expect(gaps).toContain('ch05: 0/20 flashcards')
    expect(gaps).toContain('ch05: no explanations yet')
  })
})
