import { HIDDEN_TRAITS, PERSONAS } from '../data/personas'
import { QUESTIONS } from '../data/questions'
import type { AnswerMap, Dimension, DimensionScores, Question, QuizResult } from './types'

const DIMENSIONS: Dimension[] = ['pace', 'distance', 'expression', 'novelty']
const zeroScores = (): DimensionScores => ({ pace: 0, distance: 0, expression: 0, novelty: 0 })

export function scoreQuiz(answers: AnswerMap): QuizResult {
  return scoreQuizWithQuestions(answers, QUESTIONS)
}

export function scoreQuizWithQuestions(answers: AnswerMap, questions: Question[]): QuizResult {
  if (Object.keys(answers).length !== questions.length) throw new Error(`请完成全部${questions.length}道题`)

  const totals = zeroScores()
  const positiveRanges = zeroScores()
  const negativeRanges = zeroScores()
  const maxima = zeroScores()
  const lastWeight = zeroScores()

  for (const question of questions) {
    const choice = question.choices.find((candidate) => candidate.id === answers[question.id])
    if (!choice) throw new Error('答案数据无效，请重新测试')

    for (const dimension of DIMENSIONS) {
      const weights = question.choices.map((candidate) => candidate.weights[dimension] ?? 0)
      positiveRanges[dimension] += Math.max(0, ...weights)
      negativeRanges[dimension] += Math.min(0, ...weights)
    }

    for (const [dimension, weight] of Object.entries(choice.weights) as [Dimension, number][]) {
      totals[dimension] += weight
      if (Math.abs(weight) === 2) maxima[dimension] += 1
      lastWeight[dimension] = Math.abs(weight)
    }
  }

  const scores = Object.fromEntries(DIMENSIONS.map((dimension) => {
    const total = totals[dimension]
    const range = total < 0 ? Math.abs(negativeRanges[dimension]) : positiveRanges[dimension]
    return [dimension, range === 0 ? 0 : (total / range) * 10]
  })) as DimensionScores

  const rankedDimensions = [...DIMENSIONS].sort((a, b) =>
    Math.abs(scores[b]) - Math.abs(scores[a]) ||
    maxima[b] - maxima[a] ||
    lastWeight[b] - lastWeight[a] ||
    DIMENSIONS.indexOf(a) - DIMENSIONS.indexOf(b),
  )
  const primary = rankedDimensions[0]
  const secondary = rankedDimensions[1]
  const primaryDirection: -1 | 1 = scores[primary] < 0 ? -1 : 1
  const secondaryDirection: -1 | 1 = scores[secondary] < 0 ? -1 : 1
  const persona = PERSONAS.find((item) => item.dimension === primary && item.direction === primaryDirection)
  const hiddenTrait = HIDDEN_TRAITS.find((item) => item.dimension === secondary && item.direction === secondaryDirection)

  if (!persona || !hiddenTrait) throw new Error('结果内容缺失，请稍后重试')

  return { scores, personaId: persona.id, hiddenTraitId: hiddenTrait.id, rankedDimensions }
}
