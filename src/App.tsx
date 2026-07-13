import { useEffect, useState } from 'react'
import { CalculatingScreen } from './components/CalculatingScreen'
import { HomeScreen } from './components/HomeScreen'
import { QuizScreen } from './components/QuizScreen'
import { ResultScreen } from './components/ResultScreen'
import { QUESTIONS } from './data/questions'
import { scoreQuiz } from './domain/scoring'
import type { AnswerMap, QuizResult } from './domain/types'
import { useQuiz } from './hooks/useQuiz'

type Screen = 'home' | 'quiz' | 'calculating' | 'result'

export default function App() {
  const quiz = useQuiz()
  const [screen, setScreen] = useState<Screen>(() =>
    quiz.currentIndex > 0 && quiz.currentIndex < QUESTIONS.length ? 'quiz' : 'home',
  )
  const [result, setResult] = useState<QuizResult | null>(null)
  const [recoveryMessage, setRecoveryMessage] = useState('')

  useEffect(() => {
    if (screen !== 'calculating') return
    const timer = window.setTimeout(() => setScreen('result'), 1000)
    return () => window.clearTimeout(timer)
  }, [screen])

  const start = () => {
    if (quiz.currentIndex >= QUESTIONS.length) quiz.reset()
    setRecoveryMessage('')
    setScreen('quiz')
  }

  const selectAnswer = (questionId: string, choiceId: string) => {
    const finalAnswers: AnswerMap = { ...quiz.answers, [questionId]: choiceId }
    quiz.answer(questionId, choiceId)
    if (quiz.currentIndex === QUESTIONS.length - 1) {
      try {
        setResult(scoreQuiz(finalAnswers))
        setScreen('calculating')
      } catch {
        quiz.reset()
        setResult(null)
        setRecoveryMessage('答题记录无法恢复，请重新开始测试')
        setScreen('home')
      }
    }
  }

  const restart = () => { quiz.reset(); setResult(null); setScreen('home') }

  return (
    <main className="app-shell">
      {screen === 'home' && <HomeScreen onStart={start} />}
      {screen === 'home' && recoveryMessage && <p className="storage-warning" role="alert">{recoveryMessage}</p>}
      {screen === 'quiz' && (
        <QuizScreen
          currentIndex={quiz.currentIndex}
          selectedChoiceId={quiz.answers[QUESTIONS[quiz.currentIndex]?.id]}
          storageAvailable={quiz.storageAvailable}
          onAnswer={selectAnswer}
          onBack={quiz.back}
        />
      )}
      {screen === 'calculating' && <CalculatingScreen />}
      {screen === 'result' && result && <ResultScreen result={result} onRestart={restart} />}
    </main>
  )
}
