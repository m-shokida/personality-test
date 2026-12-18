import { testItems as items } from './data/test'
import { loadProgress, type Progress } from './progress'
import type { Answers } from './scoring'

// Helpers for the attempt being answered, shared by the top, examination and history pages.

export const isComplete = (answers: Answers) => items.every((item) => answers[item.num] !== undefined)

export const answeredCount = (answers: Answers) => items.filter((item) => answers[item.num] !== undefined).length

/** The first unanswered question, or the number of items when all are answered. */
export const frontierOf = (answers: Answers) => {
  const first = items.findIndex((item) => answers[item.num] === undefined)
  return first === -1 ? items.length : first
}

/** The saved attempt, if it has at least one answer and isn't finished. */
export function loadUnfinished(): Progress | null {
  const saved = loadProgress()
  return saved && answeredCount(saved.answers) > 0 && !isComplete(saved.answers) ? saved : null
}
