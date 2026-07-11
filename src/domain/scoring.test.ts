import { describe, expect, it } from 'vitest'
import { QUESTIONS } from '../data/questions'
import { scoreQuiz } from './scoring'

describe('scoreQuiz', () => {
  it('maps the strongest positive pace score to the initiator persona', () => {
    const answers = Object.fromEntries(QUESTIONS.map((question) => [question.id, question.choices[3].id]))

    const result = scoreQuiz(answers)

    expect(result.personaId).toBe('heart-initiator')
    expect(result.rankedDimensions).toHaveLength(4)
  })

  it('is deterministic when all normalized scores tie', () => {
    const answers = Object.fromEntries(QUESTIONS.map((question) => [question.id, question.choices[1].id]))

    expect(scoreQuiz(answers)).toEqual(scoreQuiz(answers))
  })

  it('rejects incomplete answers', () => {
    expect(() => scoreQuiz({})).toThrow('请完成全部20道题')
  })

  it('rejects unknown choices even when all question keys are present', () => {
    const answers = Object.fromEntries(QUESTIONS.map((question) => [question.id, 'unknown']))

    expect(() => scoreQuiz(answers)).toThrow('答案数据无效，请重新测试')
  })
})
