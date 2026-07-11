import { useRef, useState } from 'react'
import { QUESTIONS } from '../data/questions'
import type { AnswerMap } from '../domain/types'
import { clearProgress, DATA_VERSION, loadProgress, saveProgress, type QuizProgress } from '../domain/storage'

export interface QuizState {
  currentIndex: number
  answers: AnswerMap
}

export interface UseQuizResult extends QuizState {
  storageAvailable: boolean
  answer: (questionId: string, choiceId: string) => void
  back: () => void
  reset: () => void
}

const EMPTY_STATE: QuizState = { currentIndex: 0, answers: {} }

function getDefaultStorage(): Storage | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

export function useQuiz(storage?: Storage): UseQuizResult {
  const [resolvedStorage] = useState<Storage | null>(() => storage ?? getDefaultStorage())
  const [state, setState] = useState<QuizState>(() => {
    const restored = resolvedStorage ? loadProgress(resolvedStorage) : null
    return restored
      ? { currentIndex: Math.min(restored.currentIndex, QUESTIONS.length), answers: restored.answers }
      : EMPTY_STATE
  })
  const stateRef = useRef(state)
  const [storageAvailable, setStorageAvailable] = useState(resolvedStorage !== null)

  const persist = (next: QuizState) => {
    const progress: QuizProgress = { version: DATA_VERSION, ...next }
    setStorageAvailable(resolvedStorage ? saveProgress(resolvedStorage, progress) : false)
  }

  const answer = (questionId: string, choiceId: string) => {
    const current = stateRef.current
    const next = {
      currentIndex: Math.min(current.currentIndex + 1, QUESTIONS.length),
      answers: { ...current.answers, [questionId]: choiceId },
    }
    stateRef.current = next
    setState(next)
    persist(next)
  }

  const back = () => {
    const current = stateRef.current
    const next = { ...current, currentIndex: Math.max(0, current.currentIndex - 1) }
    stateRef.current = next
    setState(next)
    persist(next)
  }

  const reset = () => {
    stateRef.current = EMPTY_STATE
    setState(EMPTY_STATE)
    if (resolvedStorage) clearProgress(resolvedStorage)
  }

  return { ...state, storageAvailable, answer, back, reset }
}
