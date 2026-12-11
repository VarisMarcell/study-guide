import type { ComponentType } from 'react'

/**
 * Types for all study-guide content. See docs/adr/002-content-format.md.
 *
 * Content lives in src/content/chapters/<chapter>/{meta,explanations,
 * animations,problems,flashcards}.ts. A content file that doesn't match these
 * types fails `npm run build`. Rules the types can't express (unique ids,
 * `section` existing in meta.ts, exactly one correct choice) are checked by
 * the content check in CI (#44).
 */

/** Every chapter in book order. */
export const CHAPTER_IDS = [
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
] as const

/** `'intro' | 'ch01' | … | 'ch11'`, so a typo in a chapter tag is a type error. */
export type ChapterId = (typeof CHAPTER_IDS)[number]

/** A topic within a chapter. `id` is a short kebab-case slug, e.g. `idempotency-keys`. */
export interface Section {
  id: string
  title: string
  /** Where this is in the book, e.g. `§5.3`. */
  bookRef?: string
}

/** A chapter's `meta.ts`. */
export interface ChapterMeta {
  id: ChapterId
  /** 0 for the Introduction, 1–11 for chapters. */
  number: number
  title: string
  sections: Section[]
}

/** Fields every content item shares. */
export interface ContentItem {
  /** `<chapter>-<type>-<nn>`, e.g. `ch05-fc-07`. Unique, never reused. */
  id: string
  chapter: ChapterId
  /** A section `id` from this chapter's meta.ts. */
  section: string
  /** Where this was checked against the book, e.g. `§5.3` or `p. 112`. */
  bookRef?: string
}

/** An explanation of one topic, in our own words. */
export interface Explanation extends ContentItem {
  title: string
  /** Markdown: paragraphs, lists, **bold**, `code`, links. */
  body: string
}

/** One answer choice. `feedback` is required: every answer gets feedback. */
export interface Choice {
  text: string
  correct: boolean
  /** Why this choice is right or wrong. */
  feedback: string
}

/** A multiple-choice practice problem with feedback on every choice. */
export interface PracticeProblem extends ContentItem {
  kind: 'multiple-choice'
  /** Markdown. */
  prompt: string
  /** 2–5 choices, exactly one correct. */
  choices: [Choice, Choice, ...Choice[]]
}

/** A flash card: a term or question on the front, a short answer on the back. */
export interface FlashCard extends ContentItem {
  front: string
  /** Markdown, kept short. */
  back: string
}

/**
 * An animation's metadata. The component itself lives in
 * src/animations/<chapter>/ and is loaded lazily via `load`.
 */
export interface AnimationEntry extends ContentItem {
  title: string
  /** Text alternative: what the animation shows (#27). */
  description: string
  /**
   * Optional width / height of the animation's drawing, as a CSS aspect-ratio,
   * e.g. '400 / 300' for an SVG with viewBox="0 0 400 300". The loading
   * placeholder uses it to hold exactly that much space (#186). Defaults to
   * '4 / 3'.
   */
  aspectRatio?: string
  load: () => Promise<{ default: ComponentType }>
}

/** Everything for one chapter, as registered in src/content/index.ts (#42). */
export interface Chapter extends ChapterMeta {
  explanations: Explanation[]
  animations: AnimationEntry[]
  problems: PracticeProblem[]
  flashcards: FlashCard[]
}
