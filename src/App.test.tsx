import { act, cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import App from './App'
import { QUESTIONS } from './data/questions'

beforeEach(() => {
  localStorage.clear()
  vi.useRealTimers()
})

afterEach(cleanup)

it('starts, answers, and moves back with accessible controls', async () => {
  const user = userEvent.setup()
  render(<App />)
  await user.click(screen.getByRole('button', { name: '\u5f00\u59cb\u6d4b\u8bd5' }))
  expect(screen.getByText('\u7b2c 1 / 20 \u9898')).toBeInTheDocument()
  expect(screen.getByRole('progressbar', { name: '\u7b54\u9898\u8fdb\u5ea6' })).toHaveAttribute('aria-valuenow', '1')
  expect(screen.getByRole('button', { name: '\u4e0a\u4e00\u9898' })).toBeDisabled()
  await user.click(screen.getByRole('button', { name: /\u9009\u9879 A/ }))
  expect(screen.getByText('\u7b2c 2 / 20 \u9898')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: '\u4e0a\u4e00\u9898' }))
  expect(screen.getByText('\u7b2c 1 / 20 \u9898')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: /\u9009\u9879 A/ })).toHaveAttribute('aria-pressed', 'true')
})

it('warns when progress cannot be stored while keeping answers usable', async () => {
  const descriptor = Object.getOwnPropertyDescriptor(window, 'localStorage')!
  Object.defineProperty(window, 'localStorage', {
    configurable: true,
    get: () => { throw new DOMException('blocked', 'SecurityError') },
  })
  try {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: '\u5f00\u59cb\u6d4b\u8bd5' }))
    expect(screen.getByRole('status')).toHaveTextContent('\u5f53\u524d\u6d4f\u89c8\u5668\u65e0\u6cd5\u4fdd\u5b58\u8fdb\u5ea6')
    await user.click(screen.getByRole('button', { name: /\u9009\u9879 A/ }))
    expect(screen.getByText('\u7b2c 2 / 20 \u9898')).toBeInTheDocument()
  } finally {
    Object.defineProperty(window, 'localStorage', descriptor)
  }
})

it('shows a calculating state for one second after all 20 answers', () => {
  vi.useFakeTimers()
  render(<App />)
  fireClick(screen.getByRole('button', { name: '\u5f00\u59cb\u6d4b\u8bd5' }))
  for (const question of QUESTIONS) {
    expect(screen.getByRole('heading', { name: question.prompt })).toBeInTheDocument()
    fireClick(screen.getByRole('button', { name: /\u9009\u9879 A/ }))
  }
  expect(screen.getByRole('status')).toHaveTextContent('正在分析你的心动信号')
  expect(screen.queryByText('\u7ed3\u679c\u5df2\u751f\u6210')).not.toBeInTheDocument()
  act(() => vi.advanceTimersByTime(999))
  expect(screen.getByRole('status')).toBeInTheDocument()
  act(() => vi.advanceTimersByTime(1))
  expect(screen.getByRole('button', { name: '\u91cd\u65b0\u6d4b\u8bd5' })).toBeInTheDocument()
})

it('returns home with a visible recovery action when final scoring rejects the answers', () => {
  render(<App />)
  fireClick(screen.getByRole('button', { name: '\u5f00\u59cb\u6d4b\u8bd5' }))
  for (const _question of QUESTIONS.slice(0, -1)) {
    fireClick(screen.getByRole('button', { name: /\u9009\u9879 A/ }))
    expect(localStorage.getItem('heart-persona:progress')).not.toBeNull()
  }

  const finalQuestion = QUESTIONS.at(-1)!
  const originalChoices = finalQuestion.choices
  try {
    finalQuestion.choices = originalChoices.slice(1)
    fireClick(screen.getByRole('button', { name: /\u9009\u9879 A/ }))
    expect(screen.getByRole('alert')).toHaveTextContent('\u7b54\u9898\u8bb0\u5f55\u65e0\u6cd5\u6062\u590d\uff0c\u8bf7\u91cd\u65b0\u5f00\u59cb\u6d4b\u8bd5')
    expect(screen.getByRole('button', { name: '\u5f00\u59cb\u6d4b\u8bd5' })).toBeInTheDocument()
    expect(localStorage.getItem('heart-persona:progress')).toBeNull()
  } finally {
    finalQuestion.choices = originalChoices
  }
})

function fireClick(element: HTMLElement) {
  act(() => element.click())
}
