import { HIDDEN_TRAITS, PERSONAS } from '../data/personas'
import type { QuizResult } from '../domain/types'
import { DimensionBars } from './DimensionBars'
import { ShareActions } from './ShareActions'

interface ResultScreenProps {
  result: QuizResult
  onRestart: () => void
}

export function ResultScreen({ result, onRestart }: ResultScreenProps) {
  const persona = PERSONAS.find((item) => item.id === result.personaId)
  const hiddenTrait = HIDDEN_TRAITS.find((item) => item.id === result.hiddenTraitId)

  if (!persona || !hiddenTrait) {
    return <section className="card"><h1>结果暂不可用</h1></section>
  }

  return (
    <section className="card result-screen">
      <p className="eyebrow">LOVE PROFILE</p>
      <h1>{persona.name}</h1>
      <blockquote>{persona.quote}</blockquote>
      <p className="lead">{persona.description}</p>
      <div className="trait">
        <strong>隐藏特质 · {hiddenTrait.name}</strong>
        <p>{hiddenTrait.description}</p>
      </div>
      <DimensionBars scores={result.scores} />
      <div className="result-lists">
        <section><h2>你的闪光点</h2><ul>{persona.strengths.map((item) => <li key={item}>{item}</li>)}</ul></section>
        <section><h2>容易踩的坑</h2><ul>{persona.pitfalls.map((item) => <li key={item}>{item}</li>)}</ul></section>
        <section><h2>心动建议</h2><ol>{persona.advice.map((item) => <li key={item}>{item}</li>)}</ol></section>
      </div>
      <ShareActions result={result} />
      <button className="back-button restart" onClick={onRestart}>重新测试</button>
      <p className="notice">本测试仅供娱乐与自我探索</p>
    </section>
  )
}
