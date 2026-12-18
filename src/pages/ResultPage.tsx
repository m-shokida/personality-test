import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router'
import Result from '../components/Result'
import { testItems as items } from '../data/test'
import { clearHistory, loadHistory, type HistoryEntry } from '../history'
import { paths, resultPath, type ExaminationState, type ResultState } from '../navigation'
import { screenTitle } from '../seo'
import { useDocumentTitle } from '../useDocumentTitle'

/** A finished result: the one named by ?id=, or the newest. */
export default function ResultPage() {
  useDocumentTitle(screenTitle.result)
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  // null until localStorage has been read (see ExaminationPage).
  const [history, setHistory] = useState<HistoryEntry[] | null>(null)

  /* oxlint-disable react/set-state-in-effect */
  useEffect(() => {
    setHistory(loadHistory())
  }, [])
  /* oxlint-enable react/set-state-in-effect */

  if (!history) return null

  const id = params.get('id')
  const entry = (id && history.find((e) => e.id === id)) || history[0]
  if (!entry) {
    return (
      <section className="mx-auto w-full max-w-3xl animate-fade-in rounded-3xl bg-white p-8 ring-1 ring-slate-200">
        <h1 className="text-xl font-bold text-navy-900">結果はまだありません</h1>
        <p className="mt-2 text-slate-600">最後まで答えると、ここに結果が出ます。</p>
        <Link to={paths.top} className="mt-4 inline-block font-bold text-navy-700 underline underline-offset-4">
          トップページへ
        </Link>
      </section>
    )
  }

  const fromHistory = (location.state as ResultState | null)?.from === 'history'

  return (
    <Result
      items={items}
      answers={entry.answers}
      viewing={entry.id === history[0].id ? null : entry}
      history={history}
      onBack={fromHistory ? () => navigate(paths.history) : undefined}
      onView={(viewId) => {
        navigate(resultPath(viewId ?? undefined), { state: location.state })
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }}
      onDeleteHistory={() => {
        clearHistory()
        navigate(paths.history)
      }}
      onRestart={() => navigate(paths.examination, { state: { fresh: true } satisfies ExaminationState })}
    />
  )
}
