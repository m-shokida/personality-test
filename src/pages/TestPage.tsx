import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import Intro from '../components/Intro'
import Quiz from '../components/Quiz'
import ResumeDialog from '../components/ResumeDialog'
import Result from '../components/Result'
import type { Answer, Item } from '../data/ipip-neo-120'
import { testItems as items } from '../data/test'
import { useFocusMode } from '../focus'
import { addHistory, clearHistory, loadHistory, type HistoryEntry } from '../history'
import { HISTORY_PATH, type TestAction } from '../navigation'
import { clearProgress, loadProgress, saveProgress, type Progress } from '../progress'
import type { Answers } from '../scoring'
import { pages, screenTitle } from '../seo'
import { useDocumentTitle } from '../useDocumentTitle'

type Screen = 'intro' | 'quiz' | 'result'

const isComplete = (answers: Answers) => items.every((item) => answers[item.num] !== undefined)

/** The first unanswered question, or the number of items when all are answered. */
const frontierOf = (answers: Answers) => {
  const first = items.findIndex((item) => answers[item.num] === undefined)
  return first === -1 ? items.length : first
}

export default function TestPage() {
  const [screen, setScreen] = useState<Screen>('intro')
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Answers>({})
  const [history, setHistory] = useState<HistoryEntry[]>([])
  /** A past result being shown instead of the one just finished. */
  const [viewingId, setViewingId] = useState<string | null>(null)
  /** An unfinished attempt found when "start" was pressed: ask whether to resume it. */
  const [unfinished, setUnfinished] = useState<Progress | null>(null)
  const location = useLocation()
  const navigate = useNavigate()

  /** Continue a saved attempt at its first unanswered question, not wherever the user was last looking. */
  const resumeFrom = (saved: Progress) => {
    setAnswers(saved.answers)
    setIndex(Math.min(frontierOf(saved.answers), items.length - 1))
    setViewingId(null)
    setScreen('quiz')
    window.scrollTo({ top: 0 })
  }

  // Saved data lives in this browser only. Read it after the first render, so that
  // render matches the prerendered HTML (which has no access to it). Setting state
  // here is the point: it is the one-time sync from localStorage after hydration.
  // The top page always opens on the intro. Resuming happens from the history page,
  // or from the question asked when "start" is pressed with an unfinished attempt saved.
  /* oxlint-disable react/set-state-in-effect, react-hooks/exhaustive-deps */
  useEffect(() => {
    setHistory(loadHistory())
    const action = location.state as TestAction | null
    if (!action) return
    // Forget the request, so reloading the page doesn't repeat it.
    navigate('.', { replace: true, state: null })
    if (action.type === 'resume') {
      const saved = loadProgress()
      if (saved && !isComplete(saved.answers)) resumeFrom(saved)
    } else {
      setViewingId(action.id)
      setScreen('result')
    }
  }, [])
  /* oxlint-enable react/set-state-in-effect, react-hooks/exhaustive-deps */

  // Only an attempt being answered is saved; a finished one moves to the history.
  useEffect(() => {
    if (screen === 'quiz') saveProgress({ index, answers })
  }, [screen, index, answers])

  // Hide the menu and footer while answering. Stopping goes to the history, where the attempt can be resumed.
  const setFocus = useFocusMode()
  useEffect(() => {
    if (screen !== 'quiz') return
    setFocus({ onExit: () => navigate(HISTORY_PATH) })
    return () => setFocus(null)
  }, [screen, setFocus, navigate])

  const frontier = frontierOf(answers)

  const start = () => {
    clearProgress()
    setAnswers({})
    setIndex(0)
    setViewingId(null)
    setScreen('quiz')
    // The button may be at the bottom of the top page.
    window.scrollTo({ top: 0 })
  }

  // From the top page: a new attempt, unless an unfinished one is saved; then ask first.
  const requestStart = () => {
    const saved = loadProgress()
    if (saved && Object.keys(saved.answers).length > 0 && !isComplete(saved.answers)) setUnfinished(saved)
    else start()
  }

  const answer = (item: Item, value: Answer) => {
    const next = { ...answers, [item.num]: value }
    setAnswers(next)
    if (index + 1 < items.length) {
      setIndex(index + 1)
    } else if (isComplete(next)) {
      setHistory(addHistory(next))
      clearProgress()
      setScreen('result')
      window.scrollTo({ top: 0 })
    }
  }

  const deleteHistory = () => {
    clearHistory()
    setHistory([])
    setViewingId(null)
    if (!isComplete(answers)) navigate(HISTORY_PATH)
  }

  const jump = (to: number) => setIndex(Math.max(0, Math.min(to, frontier, items.length - 1)))

  const viewing = history.find((entry) => entry.id === viewingId) ?? null

  useDocumentTitle(
    screen === 'quiz'
      ? screenTitle.quiz(index + 1, items.length)
      : screen === 'result'
        ? screenTitle.result
        : pages.home.title,
  )

  return (
    <>
      {screen === 'intro' && <Intro count={items.length} onStart={requestStart} />}
      {unfinished && (
        <ResumeDialog
          answered={Object.keys(unfinished.answers).length}
          total={items.length}
          onResume={() => {
            resumeFrom(unfinished)
            setUnfinished(null)
          }}
          onRestart={() => {
            setUnfinished(null)
            start()
          }}
          onCancel={() => setUnfinished(null)}
        />
      )}
      {screen === 'quiz' && (
        <Quiz items={items} index={index} answers={answers} onAnswer={answer} onJump={jump} />
      )}
      {screen === 'result' && (
        <Result
          items={items}
          answers={viewing?.answers ?? answers}
          viewing={viewing}
          history={history}
          // A result opened from the history has no finished attempt behind it: offer the way back there.
          onBack={isComplete(answers) ? undefined : () => navigate(HISTORY_PATH)}
          onView={(id) => {
            setViewingId(id)
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
          onDeleteHistory={deleteHistory}
          onRestart={start}
        />
      )}
    </>
  )
}
