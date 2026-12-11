/** "Introduction" or "5. Exactly Once". Shared by navigation and pages. */
export function chapterLabel(number: number, title: string) {
  return number === 0 ? title : `${number}. ${title}`
}

/** "Introduction" or "Chapter 5: Exactly Once". Used as the chapter page's heading and title. */
export function chapterHeading(chapter: { number: number; title: string }) {
  return chapter.number === 0 ? chapter.title : `Chapter ${chapter.number}: ${chapter.title}`
}

/** "Introduction" or "Ch 5: Exactly Once". Used in links to a chapter's activities. */
export function chapterShortName(chapter: { number: number; title: string }) {
  return chapter.number === 0 ? chapter.title : `Ch ${chapter.number}: ${chapter.title}`
}

/** The id of a section's <h2> on its chapter page, e.g. `ch05-outbox`. */
export function sectionHeadingId(chapterId: string, sectionId: string) {
  return `${chapterId}-${sectionId}`
}
