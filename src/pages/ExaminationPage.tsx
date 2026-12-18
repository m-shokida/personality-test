import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { frontierOf, isComplete, loadUnfinished } from '../attempt'
import Quiz from '../components/Quiz'
import type { Answer, Item } from '../data/ipip-neo-120'
import { testItems as items } from '../data/test'
import { useFocusMode } from '../focus'
import { addHistory } from '../history'
import { paths, type ExaminationState } from '../navigation'
import { clearProgress, saveProgress } from '../progress'
import type { Answers } from '../scoring'
import { screenTitle } from '../seo'
import { useDocumentTitle } from '../useDocumentTitle'

/**
 * Answering the questions. Opens on the saved attempt (at its first unanswered question),
 * or on a new one when asked to start fresh. Reloading the page keeps the place.
 */
export default function ExaminationPage() {
  const navigate = useNavigate()
  const location = useLocation()
  // Nothing is shown until the saved attempt has been read, so the prerendered HTML
  // (which can't see it) matches the first render and nothing jumps.
  const [loaded, setLoaded] = useState(false)
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Answers>({})

  /* oxlint-disable react/set-state-in-effect, react-hooks/exhaustive-deps */
  useEffect(() => {
    if ((location.state as ExaminationState | null)?.fresh) {
      clearProgress()
      // Forget the request, so reloading the page resumes instead of starting over again.
      navigate('.', { replace: true, state: null })
    } else {
      const saved = loadUnfinished()
      if (saved) {
        setAnswers(saved.answers)
        setIndex(Math.min(frontierOf(saved.answers), items.length - 1))
      }
    }
    setLoaded(true)
  }, [])
  /* oxlint-enable react/set-state-in-effect, react-hooks/exhaustive-deps */

  // Hide the menu and footer while answering. Stopping goes to the history, where the attempt can be resumed.
  const setFocus = useFocusMode()
  useEffect(() => {
    setFocus({ onExit: () => navigate(paths.history) })
    return () => setFocus(null)
  }, [setFocus, navigate])

  useDocumentTitle(screenTitle.quiz(index + 1, items.length))

  if (!loaded) return null

  const answer = (item: Item, value: Answer) => {
    const next = { ...answers, [item.num]: value }
    setAnswers(next)
    if (index + 1 < items.length) {
      setIndex(index + 1)
      saveProgress({ index: index + 1, answers: next })
    } else if (isComplete(next)) {
      // The finished attempt moves to the history; replace this page so "back" doesn't reopen it.
      addHistory(next)
      clearProgress()
      navigate(paths.result, { replace: true })
    }
  }

  const jump = (to: number) => {
    const next = Math.max(0, Math.min(to, frontierOf(answers), items.length - 1))
    setIndex(next)
    saveProgress({ index: next, answers })
  }

  return <Quiz items={items} index={index} answers={answers} onAnswer={answer} onJump={jump} />
}
