/**
 * How many pixels short the page is of letting `heading` scroll to the top
 * (after its `scroll-margin-top`). 0 when there's already enough room.
 */
export function scrollShortfall(heading: HTMLElement) {
  const page = document.scrollingElement ?? document.documentElement
  const margin = parseFloat(getComputedStyle(heading).scrollMarginTop) || 0
  const wanted = heading.getBoundingClientRect().top + window.scrollY - margin
  const maxScroll = page.scrollHeight - window.innerHeight
  return Math.max(0, Math.ceil(wanted - maxScroll))
}
