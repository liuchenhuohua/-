import { describe, expect, it } from 'vitest'
import './types'
import type { DimensionScores } from './types'

describe('domain types', () => {
  it('represents all four dimensions', () => {
    const scores: DimensionScores = { pace: 0, distance: 0, expression: 0, novelty: 0 }
    expect(Object.keys(scores)).toHaveLength(4)
  })
})
