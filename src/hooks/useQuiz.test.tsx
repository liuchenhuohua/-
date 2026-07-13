import { act, renderHook } from '@testing-library/react'
import { StrictMode, type ReactNode } from 'react'
import { beforeEach, expect, it, vi } from 'vitest'
import { DATA_VERSION, STORAGE_KEY } from '../domain/storage'
import { useQuiz } from './useQuiz'

beforeEach(() => localStorage.clear())

it('records the answer and advances one question', () => {
  const { result } = renderHook(() => useQuiz())
  act(() => result.current.answer('pace-1', 'pace-1-1'))
  expect(result.current.answers).toEqual({ 'pace-1': 'pace-1-1' })
  expect(result.current.currentIndex).toBe(1)
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)!)).toEqual({ version: DATA_VERSION, currentIndex: 1, answers: { 'pace-1': 'pace-1-1' } })
})

it('back never moves below zero', () => {
  const { result } = renderHook(() => useQuiz())
  act(() => result.current.back())
  expect(result.current.currentIndex).toBe(0)
})

it('restores the current question after going back while preserving the answered prefix', () => {
  const first = renderHook(() => useQuiz())
  act(() => first.result.current.answer('pace-1', 'pace-1-1'))
  act(() => first.result.current.answer('pace-2', 'pace-2-2'))
  act(() => first.result.current.answer('pace-3', 'pace-3-3'))
  act(() => first.result.current.back())
  expect(first.result.current.currentIndex).toBe(2)
  first.unmount()

  const restored = renderHook(() => useQuiz())
  expect(restored.result.current.currentIndex).toBe(2)
  expect(restored.result.current.answers).toEqual({
    'pace-1': 'pace-1-1',
    'pace-2': 'pace-2-2',
    'pace-3': 'pace-3-3',
  })
})

it('restores saved state on mount', () => {
  const answers = {
    'pace-1': 'pace-1-2',
    'pace-2': 'pace-2-3',
    'pace-3': 'pace-3-4',
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: DATA_VERSION, currentIndex: 3, answers }))
  const { result } = renderHook(() => useQuiz())
  expect(result.current.currentIndex).toBe(3)
  expect(result.current.answers).toEqual(answers)
})

it('reset clears memory and storage', () => {
  const { result } = renderHook(() => useQuiz())
  act(() => result.current.answer('pace-1', 'pace-1-1'))
  act(() => result.current.reset())
  expect(result.current.currentIndex).toBe(0)
  expect(result.current.answers).toEqual({})
  expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
})

it('reports storage failure without blocking answers', () => {
  const storage = { getItem: () => null, setItem: () => { throw new Error('quota') }, removeItem: () => undefined } as unknown as Storage
  const { result } = renderHook(() => useQuiz(storage))
  act(() => result.current.answer('pace-1', 'pace-1-1'))
  expect(result.current.answers).toEqual({ 'pace-1': 'pace-1-1' })
  expect(result.current.storageAvailable).toBe(false)
})

it('keeps the quiz usable when the localStorage getter throws', () => {
  const descriptor = Object.getOwnPropertyDescriptor(window, 'localStorage')!
  Object.defineProperty(window, 'localStorage', {
    configurable: true,
    get: () => { throw new DOMException('blocked', 'SecurityError') },
  })

  try {
    const { result } = renderHook(() => useQuiz())
    expect(result.current.storageAvailable).toBe(false)
    act(() => result.current.answer('pace-1', 'pace-1-1'))
    expect(result.current.currentIndex).toBe(1)
    expect(result.current.answers).toEqual({ 'pace-1': 'pace-1-1' })
    expect(result.current.storageAvailable).toBe(false)
  } finally {
    Object.defineProperty(window, 'localStorage', descriptor)
  }
})

it('writes once per action under StrictMode', () => {
  const storage = {
    getItem: vi.fn(() => null),
    setItem: vi.fn(),
    removeItem: vi.fn(),
  } as unknown as Storage
  const wrapper = ({ children }: { children: ReactNode }) => <StrictMode>{children}</StrictMode>
  const { result } = renderHook(() => useQuiz(storage), { wrapper })

  act(() => result.current.answer('pace-1', 'pace-1-1'))

  expect(storage.setItem).toHaveBeenCalledTimes(1)
})
