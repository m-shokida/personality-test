import type { Answer, Item } from '../data/ipip-neo-120'
import type { Answers } from '../scoring'
import Icon from './Icon'
import QuestionCard from './QuestionCard'

/** Shown for the first few questions only, while the way of answering is still forming. */
const TIPS_UNTIL = 3
const tips = ['ふだんの自分で答える', '考え込まずに答える', '「どちらともいえない」に逃げすぎない']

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
  const answeredCount = Object.keys(answers).length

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

      {index < TIPS_UNTIL && (
        <ul className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-slate-600 sm:text-sm" aria-label="答えるときのコツ">
          {tips.map((tip) => (
            <li key={tip} className="flex items-center gap-1">
              <Icon name="check" className="size-4 shrink-0 text-teal-600" />
              {tip}
            </li>
          ))}
        </ul>
      )}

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
        {/* One cell per question, display only. */}
        <div className="mt-2 grid grid-cols-20 gap-0.5 sm:gap-1" aria-hidden="true">
          {items.map((it, i) => (
            <div
              key={it.num}
              className={`aspect-square rounded-sm ${
                i === index
                  ? 'bg-amber-400'
                  : answers[it.num] !== undefined
                    ? 'bg-slate-500'
                    : 'bg-slate-200'
              }`}
            />
          ))}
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
