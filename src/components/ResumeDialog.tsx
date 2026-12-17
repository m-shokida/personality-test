import { useEffect, useRef } from 'react'
import Icon from './Icon'

interface Props {
  answered: number
  total: number
  onResume: () => void
  onRestart: () => void
  onCancel: () => void
}

/** Asked when "start" is pressed while an unfinished attempt is saved. */
export default function ResumeDialog({ answered, total, onResume, onRestart, onCancel }: Props) {
  const first = useRef<HTMLButtonElement>(null)

  // Focus the main choice, and let Escape close the dialog.
  useEffect(() => {
    first.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onCancel])

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-navy-900/40 p-4 sm:items-center" onClick={onCancel}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="resume-title"
        className="w-full max-w-md animate-fade-in rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="resume-title" className="text-lg font-bold text-navy-900">
          途中でやめた検査があります
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          {total}問のうち{answered}問に答えています。続きから再開しますか？
        </p>
        <div className="mt-6 space-y-3">
          <button
            ref={first}
            type="button"
            onClick={onResume}
            className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-navy-700 py-3.5 font-bold text-white transition hover:bg-navy-600"
          >
            {answered + 1}問目から再開する
            <Icon name="arrow" className="size-5" />
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="w-full rounded-2xl border-2 border-slate-200 py-3 font-bold text-slate-700 transition hover:border-slate-300"
          >
            最初からはじめる
          </button>
        </div>
        <p className="mt-3 text-center text-xs text-slate-500">最初からはじめると、途中の回答は消えます。</p>
        <button
          type="button"
          onClick={onCancel}
          className="mt-4 block w-full text-center text-sm text-slate-500 underline hover:text-slate-800"
        >
          やめる
        </button>
      </div>
    </div>
  )
}
