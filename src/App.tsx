import { useEffect, useState } from 'react'
import { CalculatingScreen } from './components/CalculatingScreen'
import { HomeScreen } from './components/HomeScreen'
import { QuizScreen } from './components/QuizScreen'
import { QUESTIONS } from './data/questions'
import { scoreQuiz } from './domain/scoring'
import type { AnswerMap, QuizResult } from './domain/types'
import { useQuiz } from './hooks/useQuiz'

type Screen = 'home' | 'quiz' | 'calculating' | 'result'

export default function App() {
  const quiz = useQuiz()
  const [screen, setScreen] = useState<Screen>('home')
  const [result, setResult] = useState<QuizResult | null>(null)

  useEffect(() => {
    if (screen !== 'calculating') return
    const timer = window.setTimeout(() => setScreen('result'), 1000)
    return () => window.clearTimeout(timer)
  }, [screen])

  const start = () => {
    if (quiz.currentIndex >= QUESTIONS.length) quiz.reset()
    setScreen('quiz')
  }

  const selectAnswer = (questionId: string, choiceId: string) => {
    const finalAnswers: AnswerMap = { ...quiz.answers, [questionId]: choiceId }
    quiz.answer(questionId, choiceId)
    if (quiz.currentIndex === QUESTIONS.length - 1) {
      setResult(scoreQuiz(finalAnswers))
      setScreen('calculating')
    }
  }

  return (
    <main className="app-shell">
      {screen === 'home' && <HomeScreen onStart={start} />}
      {screen === 'quiz' && (
        <QuizScreen
          currentIndex={quiz.currentIndex}
          storageAvailable={quiz.storageAvailable}
          onAnswer={selectAnswer}
          onBack={quiz.back}
        />
      )}
      {screen === 'calculating' && <CalculatingScreen />}
      {screen === 'result' && result && (
        <section className="card result-placeholder" aria-labelledby="result-title">
          <p className="eyebrow">LOVE PROFILE</p>
          <h1 id="result-title">&#x7ED3;&#x679C;&#x5DF2;&#x751F;&#x6210;</h1>
        </section>
      )}
    </main>
  )
}
