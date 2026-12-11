import { useParams } from 'react-router'
import { usePageTitle } from '../components/usePageTitle'

// Placeholder: replaced by the chapter page template story.
export default function ChapterPage() {
  const { chapterId } = useParams()
  usePageTitle(`Chapter ${chapterId}`)
  return (
    <>
      <h1>Chapter {chapterId}</h1>
      <p>Chapter content coming soon.</p>
    </>
  )
}
