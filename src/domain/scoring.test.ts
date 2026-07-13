import { describe, expect, it } from 'vitest'
import { QUESTIONS } from '../data/questions'
import { scoreQuiz, scoreQuizWithQuestions } from './scoring'

const BALANCED_CHOICES = [0, 0, 3, 2, 2]

function answersByDimension(choiceIndexes: Partial<Record<(typeof QUESTIONS)[number]['primary'], number[]>>) {
  const seen = { pace: 0, distance: 0, expression: 0, novelty: 0 }

  return Object.fromEntries(QUESTIONS.map((question) => {
    const indexInDimension = seen[question.primary]++
    const choiceIndex = choiceIndexes[question.primary]?.[indexInDimension] ?? BALANCED_CHOICES[indexInDimension]
    return [question.id, question.choices[choiceIndex].id]
  }))
}

describe('scoreQuiz', () => {
  it('maps a uniquely strongest positive pace score to the initiator persona', () => {
    const answers = answersByDimension({
      pace: [3, 3, 3, 3, 3],
      distance: [1, 1, 1, 1, 1],
    })

    const result = scoreQuiz(answers)

    expect(result.scores).toEqual({ pace: 10, distance: -5, expression: 0, novelty: 0 })
    expect(result.rankedDimensions[0]).toBe('pace')
    expect(result.personaId).toBe('heart-initiator')
    expect(result.hiddenTraitId).toBe('boundary-pro')
  })

  it('uses the fixed dimension order when all scores and tie-break metadata tie', () => {
    const answers = Object.fromEntries(QUESTIONS.map((question) => [question.id, question.choices[1].id]))

    const result = scoreQuiz(answers)

    expect(result.rankedDimensions).toEqual(['pace', 'distance', 'expression', 'novelty'])
    expect(result.personaId).toBe('slow-observer')
    expect(result.hiddenTraitId).toBe('boundary-pro')
  })

  it('maps a negative primary direction and a positive secondary direction', () => {
    const answers = answersByDimension({
      pace: [2, 2, 2, 2, 2],
      expression: [0, 0, 0, 0, 0],
    })

    const result = scoreQuiz(answers)

    expect(result.scores).toEqual({ pace: 5, distance: 0, expression: -10, novelty: 0 })
    expect(result.rankedDimensions.slice(0, 2)).toEqual(['expression', 'pace'])
    expect(result.personaId).toBe('clear-guardian')
    expect(result.hiddenTraitId).toBe('brave-signal')
  })

  it('rejects incomplete answers', () => {
    expect(() => scoreQuiz({})).toThrow('请完成全部20道题')
  })

  it('rejects unknown choices even when all question keys are present', () => {
    const answers = Object.fromEntries(QUESTIONS.map((question) => [question.id, 'unknown']))

    expect(() => scoreQuiz(answers)).toThrow('答案数据无效，请重新测试')
  })

  it('normalizes equal relative tendencies across dimensions with different reachable ranges', () => {
    const questions = QUESTIONS.map((question) => question.primary !== 'pace' ? question : {
      ...question,
      choices: question.choices.map((choice) => ({
        ...choice,
        weights: { pace: (choice.weights.pace ?? 0) * 2 },
      })),
    })
    const answers = answersByDimension({
      pace: [2, 2, 2, 2, 2],
      distance: [2, 2, 2, 2, 2],
    })

    const result = scoreQuizWithQuestions(answers, questions)

    expect(result.scores.pace).toBe(5)
    expect(result.scores.distance).toBe(5)
    expect(result.rankedDimensions.slice(0, 2)).toEqual(['pace', 'distance'])
  })
})
