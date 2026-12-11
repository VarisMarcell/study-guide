import { Link } from 'react-router'
import { siteTitle } from '../site'
import { usePageTitle } from '../components/usePageTitle'

// Placeholder: the real home page comes from the site shell epic (#2).
export default function HomePage() {
  usePageTitle()
  return (
    <>
      <h1>{siteTitle()}</h1>
      <ul>
        <li>
          <Link to="/chapter/1">Chapter 1</Link>
        </li>
        <li>
          <Link to="/practice">Practice problems</Link>
        </li>
        <li>
          <Link to="/flashcards">Flash cards</Link>
        </li>
        <li>
          <Link to="/search">Search</Link>
        </li>
      </ul>
    </>
  )
}
