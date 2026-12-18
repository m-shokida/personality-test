import { useState } from 'react'
import { useNavigate } from 'react-router'
import { answeredCount, loadUnfinished } from '../attempt'
import Intro from '../components/Intro'
import ResumeDialog from '../components/ResumeDialog'
import { testItems as items } from '../data/test'
import { paths, type ExaminationState } from '../navigation'
import type { Progress } from '../progress'
import { pages } from '../seo'
import { useDocumentTitle } from '../useDocumentTitle'

/** The top page. Starting opens the examination page; with an unfinished attempt saved, it asks first. */
export default function TopPage() {
  useDocumentTitle(pages.home.title)
  const navigate = useNavigate()
  const [unfinished, setUnfinished] = useState<Progress | null>(null)

  const startNew = () => navigate(paths.examination, { state: { fresh: true } satisfies ExaminationState })
  const requestStart = () => {
    const saved = loadUnfinished()
    if (saved) setUnfinished(saved)
    else startNew()
  }

  return (
    <>
      <Intro count={items.length} onStart={requestStart} />
      {unfinished && (
        <ResumeDialog
          answered={answeredCount(unfinished.answers)}
          total={items.length}
          onResume={() => navigate(paths.examination)}
          onRestart={startNew}
          onCancel={() => setUnfinished(null)}
        />
      )}
    </>
  )
}
