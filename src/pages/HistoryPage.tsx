import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import Icon from '../components/Icon'
import { domains } from '../data/ipip-neo-120'
import { testItems as items } from '../data/test'
import { clearHistory, formatDate, loadHistory, type HistoryEntry } from '../history'
import { paths, resultPath, type ResultState } from '../navigation'
import { loadProgress, type Progress } from '../progress'
import { score } from '../scoring'
import { pages } from '../seo'
import { domainTheme } from '../theme'
import { useDocumentTitle } from '../useDocumentTitle'

/** The only place to resume an unfinished attempt or reopen a past result. */
export default function HistoryPage() {
  useDocumentTitle(pages.history.title)
  const navigate = useNavigate()
  // null until localStorage has been read, so nothing flashes as "empty" first.
  const [progress, setProgress] = useState<Progress | null | undefined>(undefined)
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [confirmDelete, setConfirmDelete] = useState(false)

  // Read after the first render, so it matches the prerendered HTML (see TestPage).
  /* oxlint-disable react/set-state-in-effect */
  useEffect(() => {
    setProgress(loadProgress())
    setHistory(loadHistory())
  }, [])
  /* oxlint-enable react/set-state-in-effect */

  const loaded = progress !== undefined
  const answered = progress ? Object.keys(progress.answers).length : 0
  const unfinished = answered > 0 && answered < items.length

  return (
    <section className="mx-auto w-full max-w-3xl animate-fade-in">
      <h1 className="text-2xl font-bold text-navy-900 md:text-3xl">履歴</h1>
      <p className="mt-2 leading-relaxed text-slate-600">
        この端末で受けた検査の記録です。ほかの端末やブラウザとは共有されません。
      </p>

      {loaded && (
        <div className="mt-8 space-y-10">
          {unfinished && (
            <div className="rounded-3xl bg-white p-6 ring-1 ring-slate-200 sm:p-8">
              <h2 className="font-bold text-navy-900">途中の検査</h2>
              <p className="mt-1 text-sm text-slate-600">
                {items.length}問のうち{answered}問に答えています。
              </p>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-navy-700" style={{ width: `${(answered / items.length) * 100}%` }} />
              </div>
              <button
                type="button"
                onClick={() => navigate(paths.examination)}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-navy-700 px-10 py-4 font-bold text-white transition hover:bg-navy-600 sm:w-auto"
              >
                {answered + 1}問目から再開する
                <Icon name="arrow" className="size-5" />
              </button>
            </div>
          )}

          <div>
            <h2 className="font-bold text-navy-900">過去の結果</h2>
            {history.length === 0 ? (
              <div className="mt-3 rounded-3xl bg-white p-6 text-sm text-slate-600 ring-1 ring-slate-200">
                <p>まだ結果はありません。最後まで答えると、ここに残ります。</p>
                <Link to={paths.top} className="mt-3 inline-flex items-center gap-1 font-bold text-navy-700 underline underline-offset-4">
                  トップページへ
                  <Icon name="arrow" className="size-4" />
                </Link>
              </div>
            ) : (
              <>
                <ul className="mt-3 divide-y divide-slate-100 overflow-hidden rounded-3xl bg-white ring-1 ring-slate-200">
                  {history.map((entry) => {
                    const s = score(items, entry.answers)
                    return (
                      <li key={entry.id}>
                        <button
                          type="button"
                          onClick={() => navigate(resultPath(entry.id), { state: { from: 'history' } satisfies ResultState })}
                          className="flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-2 px-6 py-4 text-left hover:bg-slate-50"
                        >
                          <span className="text-sm font-bold text-slate-800">{formatDate(entry.finishedAt)}</span>
                          <span className="flex items-center gap-3">
                            <span className="flex gap-2">
                              {domains.map((d) => (
                                <span key={d.id} className={`text-xs font-bold tabular-nums ${domainTheme[d.id].text}`}>
                                  {domainTheme[d.id].mark}
                                  {s.domains[d.id].mean.toFixed(1)}
                                </span>
                              ))}
                            </span>
                            <span className="inline-flex items-center gap-1 text-sm font-bold text-navy-700">
                              結果を見る
                              <Icon name="arrow" className="size-4" />
                            </span>
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
                <div className="mt-3 text-right text-xs">
                  {confirmDelete ? (
                    <span className="inline-flex flex-wrap items-center justify-end gap-3">
                      <span className="text-slate-600">過去の結果をすべて削除しますか？</span>
                      <button
                        type="button"
                        onClick={() => {
                          clearHistory()
                          setHistory([])
                          setConfirmDelete(false)
                        }}
                        className="font-bold text-rose-600 underline"
                      >
                        削除する
                      </button>
                      <button type="button" onClick={() => setConfirmDelete(false)} className="text-slate-500 underline">
                        やめる
                      </button>
                    </span>
                  ) : (
                    <button type="button" onClick={() => setConfirmDelete(true)} className="text-slate-500 underline">
                      過去の結果をすべて削除する
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
