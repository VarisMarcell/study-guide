import { useSyncExternalStore } from 'react'
import {
  createProgressStore,
  STORAGE_KEY,
  type CardStatus,
  type ProgressStore,
  type StorageLike,
  type StudyProgress,
} from './store'

/**
 * Study progress saved on this device (story #177).
 *
 *   const { progress, recordProblem, markCard, reset } = useStudyProgress()
 *   recordProblem('ch05-pp-03', true)
 *   markCard('ch05-fc-07', 'still-learning')
 *   progress.problems['ch05-pp-03']?.result // 'correct'
 *
 * Every component using the hook sees the same progress and re-renders when
 * it changes, including changes made in another tab.
 */
export function useStudyProgress(): {
  progress: StudyProgress
  recordProblem: (id: string, correct: boolean) => void
  markCard: (id: string, status: CardStatus) => void
  reset: () => void
} {
  const store = getProgressStore()
  const progress = useSyncExternalStore(store.subscribe, store.get, store.get)
  return {
    progress,
    recordProblem: (id, correct) => store.recordProblem(id, correct),
    markCard: (id, status) => store.markCard(id, status),
    reset: () => store.reset(),
  }
}

let store: ProgressStore | undefined

/** The one store the app shares, backed by `localStorage` when it's available. */
export function getProgressStore(): ProgressStore {
  if (!store) {
    store = createProgressStore(browserStorage())
    if (typeof window !== 'undefined') {
      // Another tab saved or reset progress: pick up its copy.
      window.addEventListener('storage', (event) => {
        if (event.key === STORAGE_KEY || event.key === null) store?.reload()
      })
    }
  }
  return store
}

function browserStorage(): StorageLike | null {
  try {
    // Reading `localStorage` itself throws in some locked-down browsers.
    return typeof window === 'undefined' ? null : window.localStorage
  } catch {
    return null
  }
}
