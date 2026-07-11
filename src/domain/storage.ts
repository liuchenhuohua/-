import type { AnswerMap } from './types'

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
  if (!Number.isInteger(value.currentIndex) || (value.currentIndex as number) < 0) return false
  if (!isRecord(value.answers)) return false
  return Object.entries(value.answers).every(
    ([questionId, choiceId]) => questionId.length > 0 && typeof choiceId === 'string' && choiceId.length > 0,
  )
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
