import { Link } from 'react-router'
import { chapterLabel } from '../components/chapterLabel'
import { usePageTitle } from '../components/usePageTitle'
import { getChapters } from '../content/api'
import { TARGETS } from '../content/validate'
import { siteTitle } from '../site'
import './HomePage.css'

/**
 * Home (story #47): every chapter in book order with its key topics, how much
 * content it has so far, and links to its page, practice problems and flash
 * cards. Single column on phones, a grid on wider screens.
 */
export default function HomePage() {
  usePageTitle()
  const chapters = getChapters()
  return (
    <>
      <h1>{siteTitle()}</h1>
      <p>
        An interactive study guide for the Introduction through Chapter 11: explanations,
        animations, practice problems and flash cards for every chapter.
      </p>

      <ul className="home-chapters" aria-label="Chapters">
        {chapters.map((chapter) => {
          const headingId = `home-${chapter.id}`
          return (
            <li key={chapter.id} className="home-chapter">
              <h2 id={headingId}>
                <Link to={`/chapter/${chapter.id}`}>
                  {chapterLabel(chapter.number, chapter.title)}
                </Link>
              </h2>

              <p className="home-topics">
                <span className="visually-hidden">Topics: </span>
                {chapter.sections.map((s) => s.title).join(' · ')}
              </p>

              <dl className="home-counts">
                <div>
                  <dt>Explanations</dt>
                  <dd>{chapter.explanations.length}</dd>
                </div>
                <div>
                  <dt>Animations</dt>
                  <dd>
                    {chapter.animations.length}/{TARGETS.animations}
                  </dd>
                </div>
                <div>
                  <dt>Problems</dt>
                  <dd>
                    {chapter.problems.length}/{TARGETS.problems}
                  </dd>
                </div>
                <div>
                  <dt>Flash cards</dt>
                  <dd>
                    {chapter.flashcards.length}/{TARGETS.flashcards}
                  </dd>
                </div>
              </dl>

              <ul className="home-study" aria-labelledby={headingId}>
                <li>
                  <Link to={`/practice?chapter=${chapter.id}`}>Practice</Link>
                </li>
                <li>
                  <Link to={`/flashcards?chapter=${chapter.id}`}>Flash cards</Link>
                </li>
              </ul>
            </li>
          )
        })}
      </ul>
    </>
  )
}
