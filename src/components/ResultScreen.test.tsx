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
  expect(screen.getByText('喜欢不必排队，真诚可以先到。')).toBeInTheDocument()
  expect(screen.getByText(/你对心动的反应速度很快/)).toBeInTheDocument()
  expect(screen.getByText('隐藏特质 · 边界感满格')).toBeInTheDocument()
  expect(screen.getByText('你懂得为彼此留白，也把自愿的靠近看得很重。')).toBeInTheDocument()
  for (const strength of ['坦率清晰', '行动力强', '敢于推进关系']) {
    expect(screen.getByText(strength)).toBeInTheDocument()
  }
  for (const pitfall of ['容易跑得过快', '可能过早加满期待']) {
    expect(screen.getByText(pitfall)).toBeInTheDocument()
  }
  for (const advice of ['主动后给对方回应空间', '用提问代替预设', '区分心动与真正合适']) {
    expect(screen.getByText(advice)).toBeInTheDocument()
  }
  expect(screen.getByText('本测试仅供娱乐与自我探索')).toBeInTheDocument()
  const dimensions = {
    心动节奏: 8,
    亲密距离: -3,
    表达浓度: 5,
    新鲜偏好: -1,
  }
  for (const [name, score] of Object.entries(dimensions)) {
    const progressbar = screen.getByRole('progressbar', { name })
    expect(progressbar).toHaveAttribute('aria-valuemin', '-10')
    expect(progressbar).toHaveAttribute('aria-valuemax', '10')
    expect(progressbar).toHaveAttribute('aria-valuenow', String(score))
  }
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
