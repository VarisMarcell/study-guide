import { Link } from 'react-router'
import { chapterHeading } from '../components/chapterLabel'
import { usePageTitle } from '../components/usePageTitle'
import { getChapters } from '../content/api'
import './NotFoundPage.css'

/**
 * Shown for any unknown address, including a chapter id that doesn't exist
 * (story #186). Says what happened in plain words and offers places to go:
 * Home, Search, and every chapter.
 */
export default function NotFoundPage() {
  usePageTitle('Page not found')
  return (
    <div className="not-found">
      <h1>Page not found</h1>
      <p>
        There's no page at this address. The link may have a typo, or the page may have moved. Here
        are some places to go instead.
      </p>

      <ul className="not-found-links">
        <li>
          <Link to="/">Go to the home page</Link>
        </li>
        <li>
          <Link to="/search">Search the study guide</Link>
        </li>
      </ul>

      <h2>Chapters</h2>
      <ul className="not-found-links">
        {getChapters().map((chapter) => (
          <li key={chapter.id}>
            <Link to={`/chapter/${chapter.id}`}>{chapterHeading(chapter)}</Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
