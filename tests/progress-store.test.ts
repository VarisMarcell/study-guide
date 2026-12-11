// Story #177: study progress saved on this device. The store takes its storage
// as an argument, so these tests use an in-memory fake instead of a browser.
import { describe, expect, it, vi } from 'vitest'
import {
  createProgressStore,
  emptyProgress,
  parseProgress,
  STORAGE_KEY,
  type StorageLike,
} from '../src/progress/store'

function fakeStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial))
  const storage: StorageLike = {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value)
    },
    removeItem: (key) => {
      data.delete(key)
    },
  }
  return { storage, data }
}

/** Storage that throws on every call, like a blocked or full localStorage. */
const brokenStorage: StorageLike = {
  getItem: () => {
    throw new Error('SecurityError')
  },
  setItem: () => {
    throw new Error('QuotaExceededError')
  },
  removeItem: () => {
    throw new Error('SecurityError')
  },
}

const NOW = new Date('2026-12-10T18:30:00.000Z')

describe('progress store', () => {
  it('starts empty when nothing is saved', () => {
    const store = createProgressStore(fakeStorage().storage)
    expect(store.get()).toEqual(emptyProgress())
  })

  it('saves problem results under one versioned key', () => {
    const { storage, data } = fakeStorage()
    const store = createProgressStore(storage)
    store.recordProblem('ch05-pp-03', true, NOW)
    store.recordProblem('ch05-pp-04', false, NOW)

    expect(store.get().problems).toEqual({
      'ch05-pp-03': { result: 'correct', answeredAt: NOW.toISOString() },
      'ch05-pp-04': { result: 'incorrect', answeredAt: NOW.toISOString() },
    })
    expect(STORAGE_KEY).toBe('study-guide:progress:v1')
    expect([...data.keys()]).toEqual([STORAGE_KEY])
  })

  it('keeps only the latest result for a problem', () => {
    const store = createProgressStore(fakeStorage().storage)
    store.recordProblem('ch05-pp-03', false, NOW)
    store.recordProblem('ch05-pp-03', true, NOW)
    expect(store.get().problems['ch05-pp-03'].result).toBe('correct')
  })

  it('saves flash-card status', () => {
    const store = createProgressStore(fakeStorage().storage)
    store.markCard('ch05-fc-07', 'still-learning', NOW)
    expect(store.get().flashcards['ch05-fc-07']).toEqual({
      status: 'still-learning',
      updatedAt: NOW.toISOString(),
    })
  })

  it('reads back what an earlier visit saved', () => {
    const { storage } = fakeStorage()
    createProgressStore(storage).recordProblem('ch01-pp-01', true, NOW)
    const later = createProgressStore(storage)
    expect(later.get().problems['ch01-pp-01'].result).toBe('correct')
  })

  it('ignores junk and data from another version', () => {
    for (const raw of ['not json', 'null', '[]', '{"version":2,"problems":{}}']) {
      const store = createProgressStore(fakeStorage({ [STORAGE_KEY]: raw }).storage)
      expect(store.get()).toEqual(emptyProgress())
    }
  })

  it('drops malformed entries and keeps good ones', () => {
    const progress = parseProgress({
      version: 1,
      problems: {
        good: { result: 'correct', answeredAt: NOW.toISOString() },
        badResult: { result: 'maybe', answeredAt: NOW.toISOString() },
        noTime: { result: 'correct' },
        notObject: 'correct',
      },
      flashcards: { card: { status: 'got-it', updatedAt: NOW.toISOString() }, bad: { status: 1 } },
    })
    expect(Object.keys(progress.problems)).toEqual(['good'])
    expect(Object.keys(progress.flashcards)).toEqual(['card'])
  })

  it('works in memory when storage is unavailable or throws', () => {
    for (const storage of [null, brokenStorage]) {
      const store = createProgressStore(storage)
      expect(store.get()).toEqual(emptyProgress())
      store.recordProblem('ch01-pp-01', true, NOW)
      expect(store.get().problems['ch01-pp-01'].result).toBe('correct')
      store.reset()
      expect(store.get()).toEqual(emptyProgress())
    }
  })

  it('reset deletes everything saved', () => {
    const { storage, data } = fakeStorage()
    const store = createProgressStore(storage)
    store.recordProblem('ch01-pp-01', true, NOW)
    store.markCard('ch01-fc-01', 'got-it', NOW)
    store.reset()
    expect(store.get()).toEqual(emptyProgress())
    expect(data.has(STORAGE_KEY)).toBe(false)
  })

  it('notifies subscribers on every change and stops after unsubscribe', () => {
    const store = createProgressStore(fakeStorage().storage)
    const listener = vi.fn()
    const unsubscribe = store.subscribe(listener)
    store.recordProblem('a', true)
    store.markCard('b', 'got-it')
    store.reset()
    expect(listener).toHaveBeenCalledTimes(3)
    unsubscribe()
    store.recordProblem('a', false)
    expect(listener).toHaveBeenCalledTimes(3)
  })

  it('returns the same object until something changes', () => {
    const store = createProgressStore(fakeStorage().storage)
    const first = store.get()
    expect(store.get()).toBe(first)
    store.recordProblem('a', true)
    expect(store.get()).not.toBe(first)
  })

  it('reload picks up changes made elsewhere (another tab)', () => {
    const { storage } = fakeStorage()
    const store = createProgressStore(storage)
    createProgressStore(storage).recordProblem('ch02-pp-01', false, NOW)
    expect(store.get().problems['ch02-pp-01']).toBeUndefined()
    store.reload()
    expect(store.get().problems['ch02-pp-01'].result).toBe('incorrect')
  })
})
