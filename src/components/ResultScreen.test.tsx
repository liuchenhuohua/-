import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import type { QuizResult } from '../domain/types'
import { ResultScreen } from './ResultScreen'
import { ShareActions } from './ShareActions'

vi.mock('../domain/poster', () => ({
  drawPoster: vi.fn(),
}))

import { drawPoster } from '../domain/poster'

const fixtureResult: QuizResult = {
  scores: { pace: 8, distance: -3, expression: 5, novelty: -1 },
  personaId: 'heart-initiator',
  hiddenTraitId: 'boundary-pro',
  rankedDimensions: ['pace', 'expression', 'distance', 'novelty'],
}

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

it('shows complete result content and disclaimer', () => {
  render(<ResultScreen result={fixtureResult} onRestart={vi.fn()} />)
  expect(screen.getByRole('heading', { name: '心动冲锋手' })).toBeInTheDocument()
  expect(screen.getByText('本测试仅供娱乐与自我探索')).toBeInTheDocument()
  expect(screen.getAllByRole('progressbar')).toHaveLength(4)
})

it('keeps copy sharing available when poster drawing fails', async () => {
  vi.mocked(drawPoster).mockRejectedValue(new Error('canvas unavailable'))
  const user = userEvent.setup()
  render(<ShareActions result={fixtureResult} />)
  await user.click(screen.getByRole('button', { name: '生成结果海报' }))
  expect(screen.getByRole('button', { name: '复制分享文案' })).toBeEnabled()
  expect(screen.getByText('海报生成失败，你仍可以复制分享文案')).toBeInTheDocument()
})

it('shows selectable text when clipboard is unavailable', async () => {
  const user = userEvent.setup()
  const clipboardDescriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard')
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: undefined })
  try {
    render(<ShareActions result={fixtureResult} />)
    await user.click(screen.getByRole('button', { name: '复制分享文案' }))
    expect((screen.getByRole('textbox') as HTMLTextAreaElement).value).toContain('心动冲锋手')
    expect(screen.getByText(/Ctrl\+C/)).toBeInTheDocument()
  } finally {
    if (clipboardDescriptor) Object.defineProperty(navigator, 'clipboard', clipboardDescriptor)
  }
})
