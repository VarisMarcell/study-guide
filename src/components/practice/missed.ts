import type { StudyProgress } from '../../progress/store'

/**
 * The problems whose last saved result is wrong (story #239), in their
 * original order. A problem answered correctly since then, or never answered,
 * is left out.
 */
export function missedProblems<T extends { id: string }>(
  problems: readonly T[],
  progress: StudyProgress,
): T[] {
  return problems.filter((problem) => progress.problems[problem.id]?.result === 'incorrect')
}
