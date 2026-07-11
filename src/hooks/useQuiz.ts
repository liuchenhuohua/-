import { useState } from 'react'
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

export function useQuiz(storage: Storage = window.localStorage): UseQuizResult {
  const [state, setState] = useState<QuizState>(() => {
    const restored = loadProgress(storage)
    return restored
      ? { currentIndex: Math.min(restored.currentIndex, QUESTIONS.length), answers: restored.answers }
      : EMPTY_STATE
  })
  const [storageAvailable, setStorageAvailable] = useState(true)

  const persist = (next: QuizState) => {
    const progress: QuizProgress = { version: DATA_VERSION, ...next }
    setStorageAvailable(saveProgress(storage, progress))
  }

  const answer = (questionId: string, choiceId: string) => {
    setState((current) => {
      const next = {
        currentIndex: Math.min(current.currentIndex + 1, QUESTIONS.length),
        answers: { ...current.answers, [questionId]: choiceId },
      }
      persist(next)
      return next
    })
  }

  const back = () => {
    setState((current) => {
      const next = { ...current, currentIndex: Math.max(0, current.currentIndex - 1) }
      persist(next)
      return next
    })
  }

  const reset = () => {
    setState(EMPTY_STATE)
    clearProgress(storage)
  }

  return { ...state, storageAvailable, answer, back, reset }
}
