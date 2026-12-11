import { useParams } from 'react-router'

// Placeholder: replaced by the chapter page template story.
export default function ChapterPage() {
  const { chapterId } = useParams()
  return (
    <main>
      <h1>Chapter {chapterId}</h1>
      <p>Chapter content coming soon.</p>
    </main>
  )
}
