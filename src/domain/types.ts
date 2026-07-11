export type Dimension = 'pace' | 'distance' | 'expression' | 'novelty'
export type DimensionScores = Record<Dimension, number>
export type AnswerMap = Record<string, string>
export type WeightMap = Partial<DimensionScores>

export interface Choice {
  id: string
  text: string
  weights: WeightMap
}

export interface Question {
  id: string
  prompt: string
  primary: Dimension
  choices: Choice[]
}

export interface PersonaCopy {
  id: string
  name: string
  quote: string
  description: string
  strengths: [string, string, string]
  pitfalls: [string, string]
  advice: [string, string, string]
  shareText: string
}

export interface Persona extends PersonaCopy {
  dimension: Dimension
  direction: -1 | 1
}

export interface QuizResult {
  scores: DimensionScores
  personaId: string
  hiddenTraitId: string
  rankedDimensions: Dimension[]
}
