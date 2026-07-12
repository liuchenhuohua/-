import { expect, it, vi } from 'vitest'
import type { QuizResult } from './types'
import { drawPoster } from './poster'

const fixtureResult: QuizResult = {
  scores: { pace: 8, distance: -3, expression: 5, novelty: -1 },
  personaId: 'heart-initiator',
  hiddenTraitId: 'boundary-pro',
  rankedDimensions: ['pace', 'expression', 'distance', 'novelty'],
}

it('draws a 1080 by 1440 poster with all result sections', async () => {
  const drawnText: string[] = []
  const gradient = { addColorStop: vi.fn() }
  const context = {
    createLinearGradient: vi.fn(() => gradient), fillRect: vi.fn(), fillText: vi.fn((text: string) => drawnText.push(text)),
    measureText: vi.fn((text: string) => ({ width: text.length * 32 })),
    fillStyle: '', font: '', textAlign: 'left', textBaseline: 'alphabetic',
  }
  const canvas = document.createElement('canvas')
  vi.spyOn(canvas, 'getContext').mockReturnValue(context as unknown as CanvasRenderingContext2D)
  await drawPoster(canvas, fixtureResult)
  expect([canvas.width, canvas.height]).toEqual([1080, 1440])
  expect(drawnText.join('')).toContain('心动人格研究所')
  expect(drawnText.join('')).toContain('心动冲锋手')
  expect(drawnText.join('')).toContain('喜欢不必排队，真诚可以先到。')
  expect(drawnText.join('')).toContain('边界感满格')
  for (const summary of ['心动节奏  8', '表达浓度  5', '亲密距离  -3', '新鲜偏好  -1']) {
    expect(drawnText.join('')).toContain(summary)
  }
  expect(context.fillText).toHaveBeenCalledWith(expect.any(String), expect.any(Number), expect.any(Number))
})

it('throws a neutral error when canvas is unavailable', async () => {
  const canvas = document.createElement('canvas')
  vi.spyOn(canvas, 'getContext').mockReturnValue(null)
  await expect(drawPoster(canvas, fixtureResult)).rejects.toThrow('canvas-unavailable')
})
