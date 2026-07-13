import { beforeEach, describe, expect, it, vi } from 'vitest'
import { DATA_VERSION, STORAGE_KEY, clearProgress, loadProgress, saveProgress } from './storage'

describe('quiz progress storage', () => {
  beforeEach(() => localStorage.clear())

  it('loads valid progress for the current data version', () => {
    const progress = {
      version: DATA_VERSION,
      currentIndex: 2,
      answers: { 'pace-1': 'pace-1-1', 'pace-2': 'pace-2-1' },
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
    expect(loadProgress(localStorage)).toEqual(progress)
  })

  it('loads a position within a longer contiguous answered prefix', () => {
    const progress = {
      version: DATA_VERSION,
      currentIndex: 1,
      answers: {
        'pace-1': 'pace-1-1',
        'pace-2': 'pace-2-2',
        'pace-3': 'pace-3-3',
      },
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
    expect(loadProgress(localStorage)).toEqual(progress)
  })

  it.each([
    { version: 99, currentIndex: 0, answers: {} },
    { version: DATA_VERSION, currentIndex: -1, answers: {} },
    { version: DATA_VERSION, currentIndex: 1.5, answers: {} },
    { version: DATA_VERSION, currentIndex: 0, answers: [] },
    { version: DATA_VERSION, currentIndex: 0, answers: { 'pace-1': 1 } },
    { version: DATA_VERSION, currentIndex: 21, answers: {} },
    { version: DATA_VERSION, currentIndex: 2, answers: { 'pace-1': 'pace-1-1' } },
    { version: DATA_VERSION, currentIndex: 1, answers: { 'pace-2': 'pace-2-1' } },
    { version: DATA_VERSION, currentIndex: 1, answers: { 'pace-1': 'unknown-choice' } },
    { version: DATA_VERSION, currentIndex: 1, answers: { 'unknown-question': 'pace-1-1' } },
  ])('rejects and clears invalid progress: %o', (progress) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
    expect(loadProgress(localStorage)).toBeNull()
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
  })

  it('clears corrupt data without throwing', () => {
    localStorage.setItem(STORAGE_KEY, '{broken')
    expect(loadProgress(localStorage)).toBeNull()
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
  })

  it('degrades safely when storage reads and cleanup fail', () => {
    const storage = { getItem: vi.fn(() => { throw new Error('denied') }), removeItem: vi.fn(() => { throw new Error('denied') }) } as unknown as Storage
    expect(loadProgress(storage)).toBeNull()
  })

  it('returns false when storage writes fail', () => {
    const storage = { setItem: () => { throw new Error('quota') } } as unknown as Storage
    expect(saveProgress(storage, { version: DATA_VERSION, currentIndex: 0, answers: {} })).toBe(false)
  })

  it('clears without throwing when storage removal fails', () => {
    const storage = { removeItem: () => { throw new Error('denied') } } as unknown as Storage
    expect(() => clearProgress(storage)).not.toThrow()
  })
})
