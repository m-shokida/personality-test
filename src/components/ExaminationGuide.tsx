import { useEffect, useRef } from 'react'
import Icon from './Icon'

/** Shown once before the first question of a new attempt. */
export default function ExaminationGuide({ total, onStart }: { total: number; onStart: () => void }) {
  // Enter starts the examination.
  const start = useRef<HTMLButtonElement>(null)
  useEffect(() => start.current?.focus(), [])

  const points = [
    { title: `${total}問・約15分です`, body: '途中で閉じても、続きから再開できます。' },
    { title: '本番のつもりで答えましょう', body: '深く考えずに、直感で答えるのがいちばんです。' },
    { title: '「良く見せすぎ」もチェックされます', body: '企業が好みそうな答えに偏っていないかも、結果でお伝えします。' },
  ]

  return (
    <section className="mx-auto w-full max-w-2xl animate-fade-in rounded-3xl bg-white px-6 py-8 ring-1 ring-slate-200 sm:px-10 sm:py-12">
      <h1 className="text-center text-2xl font-bold text-navy-900">検査をはじめる前に</h1>
      <ol className="mt-8 space-y-6">
        {points.map((p, i) => (
          <li key={p.title} className="flex gap-4">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-navy-50 text-sm font-bold text-navy-700 tabular-nums">
              {i + 1}
            </span>
            <div>
              <p className="font-bold text-slate-900">{p.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">{p.body}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-10 text-center">
        <button
          ref={start}
          type="button"
          onClick={onStart}
          className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-navy-700 px-12 py-4 text-lg font-bold text-white transition hover:bg-navy-600 active:scale-[0.99] sm:w-auto"
        >
          はじめる
          <Icon name="arrow" className="size-5" />
        </button>
      </div>
    </section>
  )
}
