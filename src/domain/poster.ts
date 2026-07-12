import { HIDDEN_TRAITS, PERSONAS } from '../data/personas'
import type { Dimension, QuizResult } from './types'

const DIMENSION_LABELS: Record<Dimension, string> = {
  pace: '心动节奏',
  distance: '亲密距离',
  expression: '表达浓度',
  novelty: '新鲜偏好',
}

function drawWrappedText(
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  startY: number,
  maxWidth: number,
) {
  let line = ''
  let y = startY
  for (const character of text) {
    if (line && context.measureText(line + character).width > maxWidth) {
      context.fillText(line, x, y)
      line = character
      y += 58
    } else {
      line += character
    }
  }
  if (line) context.fillText(line, x, y)
  return y + 58
}

export async function drawPoster(canvas: HTMLCanvasElement, result: QuizResult): Promise<void> {
  canvas.width = 1080
  canvas.height = 1440
  const context = canvas.getContext('2d')
  if (!context) throw new Error('canvas-unavailable')

  const persona = PERSONAS.find((item) => item.id === result.personaId)
  const hiddenTrait = HIDDEN_TRAITS.find((item) => item.id === result.hiddenTraitId)
  if (!persona || !hiddenTrait) throw new Error('result-unavailable')

  const gradient = context.createLinearGradient(0, 0, canvas.width, canvas.height)
  gradient.addColorStop(0, '#ff8ea3')
  gradient.addColorStop(1, '#ffd0a8')
  context.fillStyle = gradient
  context.fillRect(0, 0, canvas.width, canvas.height)

  context.fillStyle = '#2b1c2e'
  context.textAlign = 'left'
  context.textBaseline = 'alphabetic'
  context.font = '700 42px sans-serif'
  context.fillText('心动人格研究所', 90, 110)
  context.font = '800 86px sans-serif'
  context.fillText(persona.name, 90, 260)
  context.font = '42px sans-serif'
  let y = drawWrappedText(context, persona.quote, 90, 355, 900) + 50
  context.font = '700 42px sans-serif'
  context.fillText(`隐藏特质：${hiddenTrait.name}`, 90, y)
  y += 120
  context.font = '38px sans-serif'
  for (const dimension of result.rankedDimensions) {
    context.fillText(`${DIMENSION_LABELS[dimension]}  ${result.scores[dimension]}`, 90, y)
    y += 90
  }
}
