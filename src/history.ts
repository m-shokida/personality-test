import type { Answers } from './scoring'

// Finished results kept on this device only, newest first.
const KEY = 'personality-test:history:v1'
const MAX_ENTRIES = 20

export interface HistoryEntry {
  id: string
  /** ISO date and time the test was finished. */
  finishedAt: string
  answers: Answers
}

export function loadHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(KEY)
    const data = raw ? (JSON.parse(raw) as unknown) : []
    return Array.isArray(data) ? (data as HistoryEntry[]) : []
  } catch {
    return []
  }
}

function save(entries: HistoryEntry[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(entries))
  } catch {
    // Storage can be unavailable (private mode, quota). History is optional.
  }
}

export function addHistory(answers: Answers): HistoryEntry[] {
  const now = new Date()
  const entry: HistoryEntry = { id: String(now.getTime()), finishedAt: now.toISOString(), answers }
  const entries = [entry, ...loadHistory()].slice(0, MAX_ENTRIES)
  save(entries)
  return entries
}

export function clearHistory() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // Ignore: nothing to clear.
  }
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleString('ja-JP', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
