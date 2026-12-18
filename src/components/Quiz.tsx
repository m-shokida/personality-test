import { answeredCount as countAnswered, frontierOf } from '../attempt'
import type { Answer, Item } from '../data/ipip-neo-120'
import type { Answers } from '../scoring'
import QuestionCard from './QuestionCard'

interface Props {
  items: Item[]
  index: number
  answers: Answers
  onAnswer: (item: Item, answer: Answer) => void
  onJump: (index: number) => void
}

export default function Quiz({ items, index, answers, onAnswer, onJump }: Props) {
  const item = items[index]
  const selected = answers[item.num]
  const answeredCount = countAnswered(answers)
  // Questions up to the first unanswered one can be opened from the list, so the order is kept.
  const frontier = frontierOf(answers)

  return (
    <section className="mx-auto flex w-full max-w-2xl flex-1 flex-col">
      <div className="flex items-center justify-between text-sm text-slate-500">
        <button
          type="button"
          onClick={() => onJump(index - 1)}
          disabled={index === 0}
          className="rounded-lg py-2 pr-3 hover:text-slate-800 disabled:invisible"
        >
          ← 前へ
        </button>
        <span className="font-bold tabular-nums text-slate-600">
          {index + 1} / {items.length}
        </span>
        {/* Only answered questions can be skipped past, so the order is kept. */}
        <button
          type="button"
          onClick={() => onJump(index + 1)}
          disabled={selected === undefined}
          className="rounded-lg py-2 pl-3 hover:text-slate-800 disabled:invisible"
        >
          次へ →
        </button>
      </div>
      <div
        className="h-1.5 overflow-hidden rounded-full bg-slate-200"
        role="progressbar"
        aria-label="回答済みの問題"
        aria-valuemin={0}
        aria-valuemax={items.length}
        aria-valuenow={answeredCount}
      >
        <div
          className="h-full rounded-full bg-slate-700 transition-all"
          style={{ width: `${(answeredCount / items.length) * 100}%` }}
        />
      </div>

      <div className="mt-4 flex flex-1 flex-col sm:flex-none">
        <QuestionCard
          key={item.num}
          item={item}
          number={index + 1}
          selected={selected}
          onAnswer={(value) => onAnswer(item, value)}
        />
      </div>

      <details className="mt-4 text-xs text-slate-500">
        <summary className="cursor-pointer py-2 text-center hover:text-slate-800">
          一覧を見る（回答済み {answeredCount} / {items.length}）
        </summary>
        {/* One numbered cell per question; pressing one opens that question. */}
        <div className="mt-2 grid grid-cols-10 gap-1 sm:grid-cols-20">
          {items.map((it, i) => {
            const current = i === index
            const answered = answers[it.num] !== undefined
            return (
              <button
                key={it.num}
                type="button"
                onClick={() => onJump(i)}
                disabled={current || i > frontier}
                aria-label={`${i + 1}問目${answered ? '（回答済み）' : ''}`}
                aria-current={current ? 'step' : undefined}
                className={`aspect-square rounded-md text-[11px] font-bold tabular-nums transition ${
                  current
                    ? 'bg-amber-400 text-amber-950'
                    : answered
                      ? 'bg-slate-500 text-white hover:bg-slate-700'
                      : i === frontier
                        ? 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                        : 'bg-slate-200 text-slate-400'
                }`}
              >
                {i + 1}
              </button>
            )
          })}
        </div>
        <div className="mt-2 flex gap-4">
          <span className="flex items-center gap-1">
            <span className="size-3 rounded-sm bg-slate-500" />
            回答済み
          </span>
          <span className="flex items-center gap-1">
            <span className="size-3 rounded-sm bg-slate-200" />
            未回答
          </span>
          <span className="flex items-center gap-1">
            <span className="size-3 rounded-sm bg-amber-400" />
            いまの問題
          </span>
        </div>
      </details>
    </section>
  )
}
