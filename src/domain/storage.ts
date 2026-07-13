import type { AnswerMap } from './types'
import { QUESTIONS } from '../data/questions'

export const DATA_VERSION = 1
export const STORAGE_KEY = 'heart-persona:progress'

export interface QuizProgress {
  version: number
  currentIndex: number
  answers: AnswerMap
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isValidProgress(value: unknown): value is QuizProgress {
  if (!isRecord(value)) return false
  if (value.version !== DATA_VERSION) return false
  if (!Number.isInteger(value.currentIndex)) return false
  const currentIndex = value.currentIndex as number
  if (currentIndex < 0 || currentIndex > QUESTIONS.length) return false
  if (!isRecord(value.answers)) return false
  const answers = value.answers
  const entries = Object.entries(answers)
  if (currentIndex > entries.length || entries.length > QUESTIONS.length) return false
  return QUESTIONS.every((question, index) => {
    const choiceId = answers[question.id]
    if (index >= entries.length) return choiceId === undefined
    return typeof choiceId === 'string' && question.choices.some((choice) => choice.id === choiceId)
  })
}

function removeSafely(storage: Storage): void {
  try {
    storage.removeItem(STORAGE_KEY)
  } catch {
    // Storage can be unavailable (privacy mode, security policy, or quota).
  }
}

export function loadProgress(storage: Storage): QuizProgress | null {
  try {
    const raw = storage.getItem(STORAGE_KEY)
    if (!raw) return null
    const value: unknown = JSON.parse(raw)
    if (!isValidProgress(value)) {
      removeSafely(storage)
      return null
    }
    return value
  } catch {
    removeSafely(storage)
    return null
  }
}

export function saveProgress(storage: Storage, progress: QuizProgress): boolean {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(progress))
    return true
  } catch {
    return false
  }
}

export function clearProgress(storage: Storage): void {
  removeSafely(storage)
}
