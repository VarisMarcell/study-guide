import { useParams } from 'react-router'
import ChapterView from '../components/ChapterView'
import { chapterHeading } from '../components/chapterLabel'
import { usePageTitle } from '../components/usePageTitle'
import { getChapter } from '../content/api'
import NotFoundPage from './NotFoundPage'

/** `/chapter/:chapterId`, e.g. `/chapter/ch05` (story #48). Unknown ids show not-found. */
export default function ChapterPage() {
  const { chapterId } = useParams()
  const chapter = getChapter(chapterId)
  usePageTitle(chapter ? chapterHeading(chapter) : 'Page not found')
  return chapter ? <ChapterView chapter={chapter} /> : <NotFoundPage />
}
