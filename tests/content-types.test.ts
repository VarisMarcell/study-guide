import { describe, expect, it } from 'vitest'
import { CHAPTER_IDS } from '../src/content/types'

describe('CHAPTER_IDS', () => {
  it('lists the Introduction and Chapters 1–11 in book order', () => {
    expect(CHAPTER_IDS).toEqual([
      'intro',
      'ch01',
      'ch02',
      'ch03',
      'ch04',
      'ch05',
      'ch06',
      'ch07',
      'ch08',
      'ch09',
      'ch10',
      'ch11',
    ])
  })
})
