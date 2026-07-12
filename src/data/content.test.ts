import { describe, expect, it } from 'vitest'
import { PERSONAS, HIDDEN_TRAITS } from './personas'
import { QUESTIONS } from './questions'

describe('quiz content', () => {
  it('contains 20 balanced questions with four unique choices', () => {
    expect(QUESTIONS).toHaveLength(20)
    expect(QUESTIONS.filter((q) => q.primary === 'pace')).toHaveLength(5)
    expect(QUESTIONS.filter((q) => q.primary === 'distance')).toHaveLength(5)
    expect(QUESTIONS.filter((q) => q.primary === 'expression')).toHaveLength(5)
    expect(QUESTIONS.filter((q) => q.primary === 'novelty')).toHaveLength(5)

    for (const question of QUESTIONS) {
      expect(question.prompt.trim().length).toBeGreaterThan(8)
      expect(question.choices).toHaveLength(4)
      expect(new Set(question.choices.map((choice) => choice.id)).size).toBe(4)
      expect(new Set(question.choices.map((choice) => choice.text)).size).toBe(4)
      expect(question.choices.every((choice) => Object.keys(choice.weights).length <= 2)).toBe(true)
      expect(question.choices.every((choice) => choice.weights[question.primary] !== undefined)).toBe(true)
      expect(question.choices.every((choice) =>
        Object.values(choice.weights).every((weight) => weight >= -2 && weight <= 2),
      )).toBe(true)
    }
  })

  it('contains complete production copy for all eight personas', () => {
    expect(PERSONAS).toHaveLength(8)
    expect(new Set(PERSONAS.map((persona) => persona.id))).toEqual(new Set([
      'heart-initiator', 'slow-observer', 'romance-maker', 'clear-guardian',
      'safe-companion', 'free-cruiser', 'novelty-player', 'long-termist',
    ]))

    for (const persona of PERSONAS) {
      const chineseCharacters = persona.description.match(/[\u3400-\u9fff]/g)?.length ?? 0
      expect(chineseCharacters).toBeGreaterThanOrEqual(100)
      expect(chineseCharacters).toBeLessThanOrEqual(150)
      expect(persona.quote.trim()).not.toBe('')
      expect(persona.strengths).toHaveLength(3)
      expect(persona.pitfalls).toHaveLength(2)
      expect(persona.advice).toHaveLength(3)
      expect(persona.shareText.length).toBeGreaterThan(20)
    }
  })

  it('contains one hidden trait for each dimension direction', () => {
    expect(HIDDEN_TRAITS).toHaveLength(8)
    expect(new Set(HIDDEN_TRAITS.map((trait) => `${trait.dimension}:${trait.direction}`)).size).toBe(8)
    expect(HIDDEN_TRAITS.every((trait) => trait.name && trait.description)).toBe(true)
  })

  it('does not contain the mistaken anchor copy', () => {
    expect(JSON.stringify({ personas: PERSONAS, hiddenTraits: HIDDEN_TRAITS })).not.toContain('锨点')
  })

  it('uses natural copy for the third pace-2 choice', () => {
    const question = QUESTIONS.find(({ id }) => id === 'pace-2')
    expect(question?.choices[2].text).toBe('当晚分享一个轻松的小趣事')
  })
})
