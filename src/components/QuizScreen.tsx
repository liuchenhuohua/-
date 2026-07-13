import { QUESTIONS } from '../data/questions'

interface QuizScreenProps {
  currentIndex: number
  selectedChoiceId?: string
  storageAvailable: boolean
  onAnswer: (questionId: string, choiceId: string) => void
  onBack: () => void
}

const choiceLabels = ['A', 'B', 'C', 'D']

export function QuizScreen({ currentIndex, selectedChoiceId, storageAvailable, onAnswer, onBack }: QuizScreenProps) {
  const question = QUESTIONS[currentIndex]
  if (!question) return null

  return (
    <section className="card quiz-screen" aria-labelledby="question-title">
      <div className="progress-copy">
        <span>&#x7B2C; {currentIndex + 1} / {QUESTIONS.length} &#x9898;</span>
        <span aria-hidden="true">{Math.round(((currentIndex + 1) / QUESTIONS.length) * 100)}%</span>
      </div>
      <div
        className="progress-track"
        role="progressbar"
        aria-label={'\u7b54\u9898\u8fdb\u5ea6'}
        aria-valuemin={1}
        aria-valuemax={QUESTIONS.length}
        aria-valuenow={currentIndex + 1}
      >
        <span style={{ width: `${((currentIndex + 1) / QUESTIONS.length) * 100}%` }} />
      </div>
      <h1 id="question-title">{question.prompt}</h1>
      <div className="choices">
        {question.choices.map((choice, index) => (
          <button
            className={`choice-button${choice.id === selectedChoiceId ? ' selected' : ''}`}
            type="button"
            key={choice.id}
            aria-label={`\u9009\u9879 ${choiceLabels[index]}\uff1a${choice.text}`}
            aria-pressed={choice.id === selectedChoiceId}
            onClick={() => onAnswer(question.id, choice.id)}
          >
            <span aria-hidden="true" className="choice-letter">{choiceLabels[index]}</span>
            <span>{choice.text}</span>
          </button>
        ))}
      </div>
      <button className="back-button" type="button" disabled={currentIndex === 0} onClick={onBack}>
        &#x4E0A;&#x4E00;&#x9898;
      </button>
      {!storageAvailable && (
        <p className="storage-warning" role="status">
          &#x5F53;&#x524D;&#x6D4F;&#x89C8;&#x5668;&#x65E0;&#x6CD5;&#x4FDD;&#x5B58;&#x8FDB;&#x5EA6;&#xFF0C;&#x4F46;&#x4F60;&#x4ECD;&#x53EF;&#x7EE7;&#x7EED;&#x4F5C;&#x7B54;&#x3002;
        </p>
      )}
    </section>
  )
}
