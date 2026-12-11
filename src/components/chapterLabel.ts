/** "Introduction" or "5. Exactly Once". Shared by navigation and pages. */
export function chapterLabel(number: number, title: string) {
  return number === 0 ? title : `${number}. ${title}`
}
