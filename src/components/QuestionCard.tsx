import { Fragment, useEffect, useRef, useState } from 'react'
import { choices, type Answer, type Item } from '../data/ipip-neo-120'

/** Input is ignored this long after a question appears, so a double click can't answer the next one. */
const INPUT_LOCK_MS = 300

// Circle size by answer: larger at both ends, like a scale.
const circleSize: Record<Answer, string> = {
  1: 'size-12 sm:size-16',
  2: 'size-10 sm:size-13',
  3: 'size-8 sm:size-10',
  4: 'size-10 sm:size-13',
  5: 'size-12 sm:size-16',
}

// "Disagree" and "agree" get two calm hues with no good/bad meaning, so neither side looks
// like the right answer. Each side is the same at both sizes, so no single answer stands out.
const circleIdle: Record<Answer, string> = {
  1: 'border-sky-400 bg-sky-50 group-hover:border-sky-500 group-hover:bg-sky-100',
  2: 'border-sky-400 bg-sky-50 group-hover:border-sky-500 group-hover:bg-sky-100',
  3: 'border-slate-300 bg-slate-50 group-hover:border-slate-400 group-hover:bg-slate-100',
  4: 'border-amber-400 bg-amber-50 group-hover:border-amber-500 group-hover:bg-amber-100',
  5: 'border-amber-400 bg-amber-50 group-hover:border-amber-500 group-hover:bg-amber-100',
}
const circleActive: Record<Answer, string> = {
  1: 'border-sky-600 bg-sky-500 shadow-md',
  2: 'border-sky-600 bg-sky-500 shadow-md',
  3: 'border-slate-600 bg-slate-500 shadow-md',
  4: 'border-amber-600 bg-amber-500 shadow-md',
  5: 'border-amber-600 bg-amber-500 shadow-md',
}

function Lines({ lines, className }: { lines: readonly string[]; className: string }) {
  return (
    <span className={className}>
      {lines.map((line, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {line}
        </Fragment>
      ))}
    </span>
  )
}

interface CardProps {
  item: Item
  number: number
  selected: Answer | undefined
  onAnswer: (answer: Answer) => void
}

// Mounted once per question (keyed by item), so the lock restarts on every question.
export default function QuestionCard({ item, number, selected, onAnswer }: CardProps) {
  const ready = useRef(false)
  const [hovered, setHovered] = useState<Answer | null>(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      ready.current = true
    }, INPUT_LOCK_MS)
    return () => clearTimeout(timer)
  }, [])

  const choose = (answer: Answer) => {
    if (ready.current) onAnswer(answer)
  }

  // Keys 1-5 answer the question.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return
      const value = Number(e.key)
      if (value >= 1 && value <= 5) {
        e.preventDefault()
        if (ready.current) onAnswer(value as Answer)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onAnswer])

  const shown = hovered ?? selected
  const label = choices.find((c) => c.value === shown)?.ja

  return (
    <div className="flex max-h-[560px] flex-1 animate-fade-in flex-col rounded-3xl bg-white px-2 pt-8 pb-6 ring-1 ring-slate-200 sm:max-h-none sm:flex-none sm:px-10 sm:pt-12 sm:pb-8">
      <p className="sr-only">{number}問目</p>
      {/* On phones the question is centered in the space above the choices. */}
      <p className="flex min-h-20 flex-1 items-center justify-center px-2 text-center text-xl leading-relaxed font-bold text-balance sm:flex-none sm:text-2xl">
        {item.ja}
      </p>

      <div className="pt-6 sm:pt-10">
        <div className="grid grid-cols-5 items-start">
          {choices.map((choice) => {
            const active = selected === choice.value
            return (
              <button
                key={choice.value}
                type="button"
                onClick={() => choose(choice.value)}
                onMouseEnter={() => setHovered(choice.value)}
                onMouseLeave={() => setHovered(null)}
                onFocus={() => setHovered(choice.value)}
                onBlur={() => setHovered(null)}
                aria-label={choice.ja}
                aria-pressed={active}
                className="group flex flex-col items-center gap-2 rounded-xl py-1 outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
              >
                <span className="flex h-12 items-center sm:h-16">
                  <span
                    className={`block rounded-full border-2 transition group-hover:scale-110 group-active:scale-90 ${circleSize[choice.value]} ${
                      active ? circleActive[choice.value] : circleIdle[choice.value]
                    }`}
                  />
                </span>
                <span
                  className={`text-xs leading-snug sm:text-sm ${active ? 'font-bold text-slate-800' : 'text-slate-500'}`}
                >
                  <Lines className="sm:hidden" lines={choice.tiny} />
                  <Lines className="hidden sm:inline" lines={choice.short} />
                </span>
              </button>
            )
          })}
        </div>
        <p className="mt-4 h-5 text-center text-sm font-bold text-slate-600">{label ?? ''}</p>
        <p className="mt-2 hidden text-center text-xs text-slate-400 md:block">キーボードの 1〜5 でも答えられます</p>
      </div>
    </div>
  )
}
