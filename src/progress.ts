import { itemSetId } from './data/test'
import type { Answers } from './scoring'

// Answers are kept on this device only, so a long test can be resumed after reloading.
// v2: the political facet (O6) was removed, so v1 answers no longer match.
const KEY = 'personality-test:ipip-neo-120:v2'

export interface Progress {
  index: number
  answers: Answers
}

interface Saved extends Progress {
  /** The question set the answers belong to (itemSetId). */
  itemSet: string
}

/** Keys used by earlier versions. v1 included the political questions that were removed. */
const LEGACY_KEYS = ['personality-test:ipip-neo-120:v1']

export function removeLegacyData() {
  try {
    for (const key of LEGACY_KEYS) localStorage.removeItem(key)
  } catch {
    // Ignore: storage unavailable.
  }
}

export function loadProgress(): Progress | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const data = JSON.parse(raw) as Partial<Saved>
    if (data.itemSet !== itemSetId || typeof data.index !== 'number' || typeof data.answers !== 'object') {
      // Saved for other questions (or by an older version): the answers can't be trusted, so start over.
      clearProgress()
      return null
    }
    return { index: data.index, answers: data.answers ?? {} }
  } catch {
    return null
  }
}

export function saveProgress(progress: Progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...progress, itemSet: itemSetId } satisfies Saved))
  } catch {
    // Storage can be unavailable (private mode, quota). The test still works without it.
  }
}

export function clearProgress() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // Ignore: nothing to clear.
  }
}
