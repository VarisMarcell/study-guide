import type { RouteObject } from 'react-router'
import ChapterPage from './pages/ChapterPage'
import FlashcardsPage from './pages/FlashcardsPage'
import HomePage from './pages/HomePage'
import NotFoundPage from './pages/NotFoundPage'
import PracticePage from './pages/PracticePage'
import SearchPage from './pages/SearchPage'

/**
 * The single route config for the whole app.
 *
 * Feature stories add their pages here: one entry per route.
 * Paths are hash routes (see ADR-001), so `/practice` is served at `#/practice`.
 * Keep the catch-all `*` route last.
 */
export const routes: RouteObject[] = [
  { path: '/', element: <HomePage /> },
  { path: '/chapter/:chapterId', element: <ChapterPage /> },
  { path: '/practice', element: <PracticePage /> },
  { path: '/flashcards', element: <FlashcardsPage /> },
  { path: '/search', element: <SearchPage /> },
  { path: '*', element: <NotFoundPage /> },
]
