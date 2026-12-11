/**
 * Study progress saved on this device (story #177, epic #176).
 *
 * Everything lives under one versioned `localStorage` key. There's no server
 * (the site is static on GitHub Pages), so progress stays in this browser.
 *
 * The store never throws: if storage is missing (some private modes), full or
 * holds junk, progress just starts empty and is kept in memory for the visit.
 * Components use `useStudyProgress()` (useStudyProgress.ts), not this module.
 */

/** Bump the version (and write a migration) if the saved shape ever changes. */
export const STORAGE_KEY = 'study-guide:progress:v1'

export type ProblemResult = 'correct' | 'incorrect'

/** The last time a student checked an answer to one problem. */
export interface ProblemRecord {
  result: ProblemResult
  /** ISO 8601 time, e.g. `2026-12-10T18:30:00.000Z`. */
  answeredAt: string
}

/** "got-it" or "still-learning", set from the flash-card deck. */
export type CardStatus = 'got-it' | 'still-learning'

export interface CardRecord {
  status: CardStatus
  /** ISO 8601 time. */
  updatedAt: string
}

/** Progress, keyed by content id (`ch05-pp-03`, `ch05-fc-07`). */
export interface StudyProgress {
  version: 1
  problems: Readonly<Record<string, ProblemRecord>>
  flashcards: Readonly<Record<string, CardRecord>>
}

export function emptyProgress(): StudyProgress {
  return { version: 1, problems: {}, flashcards: {} }
}

/** The part of the Web Storage API the store needs, so tests can pass a fake. */
export type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

export interface ProgressStore {
  /** The current progress. The same object until something changes. */
  get(): StudyProgress
  recordProblem(id: string, correct: boolean, now?: Date): void
  markCard(id: string, status: CardStatus, now?: Date): void
  /** Deletes all saved progress. */
  reset(): void
  /** Calls `listener` after every change. Returns an unsubscribe function. */
  subscribe(listener: () => void): () => void
  /** Re-reads storage, e.g. after another tab changed it. */
  reload(): void
}

/**
 * Makes a store backed by `storage`. Pass `null` when there is no storage:
 * progress then lasts only until the page is closed.
 */
export function createProgressStore(storage: StorageLike | null): ProgressStore {
  const listeners = new Set<() => void>()
  let current = read(storage)

  function commit(next: StudyProgress) {
    current = next
    write(storage, next)
    listeners.forEach((listener) => listener())
  }

  return {
    get: () => current,
    recordProblem(id, correct, now = new Date()) {
      commit({
        ...current,
        problems: {
          ...current.problems,
          [id]: { result: correct ? 'correct' : 'incorrect', answeredAt: now.toISOString() },
        },
      })
    },
    markCard(id, status, now = new Date()) {
      commit({
        ...current,
        flashcards: { ...current.flashcards, [id]: { status, updatedAt: now.toISOString() } },
      })
    },
    reset() {
      current = emptyProgress()
      try {
        storage?.removeItem(STORAGE_KEY)
      } catch {
        // Storage refused: the in-memory reset still applies.
      }
      listeners.forEach((listener) => listener())
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    reload() {
      current = read(storage)
      listeners.forEach((listener) => listener())
    },
  }
}

function read(storage: StorageLike | null): StudyProgress {
  let raw: string | null = null
  try {
    raw = storage?.getItem(STORAGE_KEY) ?? null
  } catch {
    return emptyProgress()
  }
  if (raw === null) return emptyProgress()
  try {
    return parseProgress(JSON.parse(raw))
  } catch {
    return emptyProgress()
  }
}

function write(storage: StorageLike | null, progress: StudyProgress) {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(progress))
  } catch {
    // Full or blocked storage: keep going with the in-memory copy.
  }
}

/**
 * Keeps only well-formed entries from saved data. Anything else (another
 * version, hand-edited junk) is dropped instead of crashing the page.
 */
export function parseProgress(data: unknown): StudyProgress {
  if (!isObject(data) || data.version !== 1) return emptyProgress()

  const problems: Record<string, ProblemRecord> = {}
  if (isObject(data.problems)) {
    for (const [id, value] of Object.entries(data.problems)) {
      if (
        isObject(value) &&
        (value.result === 'correct' || value.result === 'incorrect') &&
        typeof value.answeredAt === 'string'
      ) {
        problems[id] = { result: value.result, answeredAt: value.answeredAt }
      }
    }
  }

  const flashcards: Record<string, CardRecord> = {}
  if (isObject(data.flashcards)) {
    for (const [id, value] of Object.entries(data.flashcards)) {
      if (
        isObject(value) &&
        (value.status === 'got-it' || value.status === 'still-learning') &&
        typeof value.updatedAt === 'string'
      ) {
        flashcards[id] = { status: value.status, updatedAt: value.updatedAt }
      }
    }
  }

  return { version: 1, problems, flashcards }
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
