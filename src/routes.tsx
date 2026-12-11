import type { RouteObject } from 'react-router'
import Layout from './components/Layout'
import ChapterPage from './pages/ChapterPage'
import FlashcardsPage from './pages/FlashcardsPage'
import HomePage from './pages/HomePage'
import NotFoundPage from './pages/NotFoundPage'
import PracticePage from './pages/PracticePage'
import SearchPage from './pages/SearchPage'

/**
 * The single route config for the whole app.
 *
 * Feature stories add their pages to `children`: one entry per route. Every
 * page renders inside the shared Layout (header, nav, <main>, footer), so a
 * page renders only its own content, starting with one <h1>.
 * Paths are hash routes (see ADR-001), so `/practice` is served at `#/practice`.
 * Keep the catch-all `*` route last.
 */
export const routes: RouteObject[] = [
  {
    element: <Layout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/chapter/:chapterId', element: <ChapterPage /> },
      { path: '/practice', element: <PracticePage /> },
      { path: '/flashcards', element: <FlashcardsPage /> },
      { path: '/search', element: <SearchPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]
