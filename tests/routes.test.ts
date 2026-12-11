import { matchRoutes } from 'react-router'
import { describe, expect, it } from 'vitest'
import { routes } from '../src/routes'

function matchedPath(pathname: string) {
  const matches = matchRoutes(routes, pathname)
  return matches?.at(-1)?.route.path
}

describe('routes', () => {
  it.each([
    ['/', '/'],
    ['/chapter/3', '/chapter/:chapterId'],
    ['/practice', '/practice'],
    ['/flashcards', '/flashcards'],
    ['/search', '/search'],
  ])('matches %s to %s', (pathname, expected) => {
    expect(matchedPath(pathname)).toBe(expected)
  })

  it('passes the chapter id as a param', () => {
    const matches = matchRoutes(routes, '/chapter/7')
    expect(matches?.at(-1)?.params.chapterId).toBe('7')
  })

  it('sends unknown paths to the not-found route', () => {
    expect(matchedPath('/does-not-exist')).toBe('*')
    expect(matchedPath('/chapter')).toBe('*')
  })

  it('keeps the catch-all route last', () => {
    expect(routes.at(-1)?.path).toBe('*')
  })
})
