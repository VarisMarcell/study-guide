// Story #239: the filter behind "Only problems I got wrong".
import { describe, expect, it } from 'vitest'
import { missedProblems } from '../src/components/practice/missed'
import { emptyProgress, type StudyProgress } from '../src/progress/store'

const problems = [{ id: 'p1' }, { id: 'p2' }, { id: 'p3' }, { id: 'p4' }]
const at = '2026-12-01T00:00:00.000Z'

function progressWith(results: Record<string, 'correct' | 'incorrect'>): StudyProgress {
  const progress = emptyProgress()
  for (const [id, result] of Object.entries(results)) {
    progress.problems[id] = { result, answeredAt: at }
  }
  return progress
}

describe('missedProblems', () => {
  it('keeps only problems whose last saved result is incorrect, in order', () => {
    const progress = progressWith({ p3: 'incorrect', p1: 'incorrect', p2: 'correct' })
    expect(missedProblems(problems, progress).map((p) => p.id)).toEqual(['p1', 'p3'])
  })

  it('leaves out problems never answered', () => {
    expect(missedProblems(problems, emptyProgress())).toEqual([])
  })

  it('drops a problem once its last result is correct', () => {
    expect(missedProblems(problems, progressWith({ p2: 'incorrect' }))).toHaveLength(1)
    expect(missedProblems(problems, progressWith({ p2: 'correct' }))).toEqual([])
  })

  it('ignores saved results for problems not in the list', () => {
    expect(missedProblems(problems, progressWith({ other: 'incorrect' }))).toEqual([])
  })
})
