import { useCallback, useEffect, useRef, useState } from 'react'
import type { Question, TopicId } from '../types'
import { generateQuestion, generateRandomQuestion } from '../lib/questionGenerator'
import { getTopic } from '../data/topics'
import { autoPlay, playCorrect, playWrong, playTap, speak, stopSpeaking } from '../lib/audio'
import { useQuizA11y } from '../lib/a11y'
import { SoundButton } from '../components/SoundButton'
import { scrollBehavior } from '../lib/motion'
import { QuestionVisualView } from '../components/Visuals'
import { SpeakerButton } from '../components/SpeakerButton'
import { Confetti } from '../components/Confetti'
import { StarCounter } from '../components/StarCounter'
import { HintPanel, PRAISE_SECOND_TRY, SolutionPanel, TRIED_CLS } from '../components/Feedback'
import { ConfirmQuitDialog } from '../components/ConfirmQuitDialog'
import { BackButton } from './ProfileScreen'
import { useBackGuard } from '../lib/backGuard'
import { canTryAgain, useSecondTry } from '../lib/coach'
import { fromMath, type ReviewItem } from '../lib/review'
import type { QuizMode } from './TopicScreen'

const TOPIC_QUESTIONS = 8
const CHALLENGE_SECONDS = 60

export interface QuizResult {
  mode: QuizMode
  total: number
  correct: number
  correctByTopic: Partial<Record<TopicId, number>>
}

type Status = 'answering' | 'correct' | 'wrong'

function nextQuestion(mode: QuizMode): Question {
  return mode.kind === 'challenge' ? generateRandomQuestion() : generateQuestion(mode.topicId)
}

/** Cap unik untuk satu soalan — prompt + jawapan membezakan setiap soalan. */
function questionSignature(q: Question): string {
  return `${q.prompt}|${q.answer}`
}

export function QuizScreen({
  mode,
  onFinish,
  onWrong,
  onQuit,
}: {
  mode: QuizMode
  onFinish: (r: QuizResult) => void
  /** Simpan soalan silap untuk Ulang Kaji. */
  onWrong: (item: ReviewItem) => void
  onQuit: () => void
}) {
  // Jejak soalan yang telah muncul supaya tidak berulang dalam satu sesi.
  const seenRef = useRef<Set<string>>(new Set())
  const nextUnique = useCallback((m: QuizMode): Question => {
    let q = nextQuestion(m)
    // Cuba beberapa kali untuk dapatkan soalan baru; berhenti jika kolam kecil sudah habis.
    for (let i = 0; i < 40 && seenRef.current.has(questionSignature(q)); i++) {
      q = nextQuestion(m)
    }
    seenRef.current.add(questionSignature(q))
    return q
  }, [])

  const [question, setQuestion] = useState<Question>(() => nextUnique(mode))
  const [selected, setSelected] = useState<string | null>(null)
  const [status, setStatus] = useState<Status>('answering')
  const [answered, setAnswered] = useState(0)
  const [streak, setStreak] = useState(0)
  const [showConfetti, setShowConfetti] = useState(false)
  const [timeLeft, setTimeLeft] = useState(CHALLENGE_SECONDS)
  const [confirmQuit, setConfirmQuit] = useState(false)
  const continueRef = useRef<HTMLButtonElement>(null)

  const correctByTopic = useRef<Partial<Record<TopicId, number>>>({})
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  // Kiraan sebenar dalam ref supaya finish() sentiasa baca nilai terkini
  // (elak stale closure apabila soalan terakhir dijawab betul melalui pemasa).
  const answeredRef = useRef(0)
  const correctRef = useRef(0)

  const topic = mode.kind === 'topic' ? getTopic(mode.topicId) : undefined
  // Cabaran Santai: soalan campuran yang sama, tanpa had masa.
  const isTimed = mode.kind === 'challenge' && !mode.relaxed

  const { tried, hint, offer } = useSecondTry(question, status === 'answering')

  const finish = useCallback(() => {
    stopSpeaking()
    onFinish({ mode, total: answeredRef.current, correct: correctRef.current, correctByTopic: correctByTopic.current })
  }, [mode, onFinish])

  // Baca soalan secara automatik untuk murid yang belum lancar membaca.
  useEffect(() => {
    const t = setTimeout(() => autoPlay(() => speak(question.speak, question.speakParts)), 350)
    return () => clearTimeout(t)
  }, [question])

  // Pemasa untuk Mod Cabaran Masa.
  useEffect(() => {
    // Jeda pemasa semasa dialog "Berhenti main?" dibuka.
    if (!isTimed || confirmQuit) return
    if (timeLeft <= 0) {
      finish()
      return
    }
    const id = setTimeout(() => setTimeLeft((t) => t - 1), 1000)
    return () => clearTimeout(id)
  }, [isTimed, timeLeft, finish, confirmQuit])

  // Pastikan panel maklum balas & butang "Teruskan" kelihatan pada skrin kecil.
  useEffect(() => {
    if (status !== 'wrong') return
    // Skrol ke hujung dokumen (bukan scrollIntoView — animasi pop-in bermula pada skala 0.6
    // jadi butang nampak seolah-olah sudah dalam paparan).
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: scrollBehavior() })
    continueRef.current?.focus({ preventScroll: true })
  }, [status])

  useQuizA11y(question, status === 'correct' ? (hint ? PRAISE_SECOND_TRY : 'Betul! Syabas!') : status === 'wrong' ? `Belum tepat. Jawapan betul: ${question.answer}. ${question.solution}` : hint && `Hampir! ${hint.text}`)
  useBackGuard(requestQuit)

  function requestQuit() {
    // Belum jawab apa-apa — tiada kemajuan untuk hilang, terus keluar.
    if (answeredRef.current === 0) {
      stopSpeaking()
      onQuit()
      return
    }
    stopSpeaking()
    setConfirmQuit(true)
  }

  useEffect(() => () => {
    if (advanceTimer.current) clearTimeout(advanceTimer.current)
  }, [])

  function goNext(answeredCount: number) {
    if (!isTimed && answeredCount >= TOPIC_QUESTIONS) {
      finish()
      return
    }
    setSelected(null)
    setStatus('answering')
    setQuestion(nextUnique(mode))
    window.scrollTo({ top: 0 })
  }

  function handleAnswer(choice: string) {
    if (status !== 'answering') return
    stopSpeaking()
    const isRight = choice === question.answer
    if (!isRight && !hint) {
      const item = fromMath(question)
      onWrong(item)
      setStreak(0)
      // Cabaran Masa terus ke jawapan supaya masa tidak habis pada satu soalan.
      if (!isTimed && canTryAgain(item)) {
        playWrong()
        offer(item, choice)
        return
      }
    }
    setSelected(choice)
    answeredRef.current += 1
    const newAnswered = answeredRef.current
    setAnswered(newAnswered)

    if (isRight) {
      playCorrect()
      setStatus('correct')
      // Bintang hanya untuk cubaan pertama, supaya markah kekal jujur.
      if (!hint) {
        correctRef.current += 1
        setStreak((s) => s + 1)
        correctByTopic.current[question.topicId] = (correctByTopic.current[question.topicId] ?? 0) + 1
      }
      setShowConfetti(true)
      advanceTimer.current = setTimeout(() => {
        setShowConfetti(false)
        goNext(newAnswered)
      }, 1300)
    } else {
      playWrong()
      setStatus('wrong')
    }
  }

  const progressPct = isTimed
    ? (timeLeft / CHALLENGE_SECONDS) * 100
    : (answered / TOPIC_QUESTIONS) * 100

  return (
    <div className="page page-quiz relative flex min-h-full flex-col gap-4 bg-[color:var(--color-duo-snow)] p-5">
      {showConfetti && <Confetti pieces={20} />}
      {confirmQuit && <ConfirmQuitDialog onStay={() => setConfirmQuit(false)} onQuit={onQuit} />}

      {/* Bar atas */}
      <div className="flex items-center gap-2 sm:gap-3">
        <BackButton onClick={requestQuit} />
        <SoundButton />
        <div className="flex-1">
          <div className="duo-track h-5">
            <div
              className="duo-fill"
              style={{
                width: `${Math.max(0, progressPct)}%`,
                transition: isTimed ? 'width 1s linear' : undefined,
                background: isTimed ? 'var(--color-duo-red-bright)' : 'var(--color-duo-green-bright)',
              }}
            />
          </div>
        </div>
        <StarCounter count={correctRef.current} />
        {isTimed ? (
          <div className={`duo-chip text-lg ${timeLeft <= 10 ? 'animate-wiggle border-[color:var(--color-duo-red)] text-[color:var(--color-duo-red)]' : 'text-[color:var(--color-duo-red)]'}`}>
            ⏱️ {timeLeft}s
          </div>
        ) : (
          <div className="duo-chip text-lg text-[color:var(--color-duo-green-dark)]">
            {answered}/{TOPIC_QUESTIONS}
          </div>
        )}
      </div>

      <div className="flex items-center justify-center gap-2 text-center">
        <h1 className="text-xl font-extrabold text-slate-600">
          {topic ? `${topic.emoji} ${topic.title}` : isTimed ? '⏱️ Cabaran Masa' : '🌈 Cabaran Santai'}
        </h1>
        {streak >= 2 && (
          <span className="animate-pop-in rounded-full bg-[color:var(--color-duo-orange)] px-3 py-1 text-sm font-extrabold text-white">🔥 {streak} berturut!</span>
        )}
      </div>

      {/* Kad soalan */}
      <div key={answered} className="quiz-card duo-card animate-pop-in flex flex-1 flex-col items-center justify-center gap-5 p-6">
        <div className="flex items-center gap-3">
          <h2 data-question className="text-center text-2xl font-extrabold text-slate-800 sm:text-3xl">{question.prompt}</h2>
          <SpeakerButton text={question.speak} parts={question.speakParts} />
        </div>

        <div className="flex min-h-[8rem] items-center justify-center">
          <QuestionVisualView key={`${question.prompt}|${question.answer}`} visual={question.visual} />
        </div>

        {/* Pilihan jawapan */}
        <div className="quiz-answers grid w-full max-w-md grid-cols-2 gap-3">
          {question.choices.map((choice) => {
            const isAnswer = choice === question.answer
            const isPicked = choice === selected
            let cls = 'duo-btn duo-blue'
            if (status !== 'answering') {
              if (isAnswer) cls = `duo-btn duo-green ${status === 'correct' ? 'animate-correct' : ''}`
              else if (isPicked) cls = 'duo-btn duo-red animate-shake'
              else cls = 'rounded-2xl bg-slate-100 text-slate-500'
            } else if (choice === tried) cls = TRIED_CLS
            return (
              <button
                key={choice}
                onClick={() => {
                  playTap()
                  handleAnswer(choice)
                }}
                disabled={status !== 'answering' || choice === tried}
                className={`px-4 py-5 text-2xl font-extrabold sm:text-3xl ${cls}`}
              >
                {choice}
              </button>
            )
          })}
        </div>
      </div>

      {/* Maklum balas */}
      {status === 'correct' && (
        <div className="quiz-praise animate-pop-in rounded-3xl bg-[#d7ffb8] p-4 text-center text-2xl font-extrabold text-[color:var(--color-duo-green-dark)]">
          {hint ? `💪 ${PRAISE_SECOND_TRY}` : '🎉 Betul! Syabas!'} 🌟
        </div>
      )}
      {status === 'answering' && hint && <HintPanel hint={hint} />}
      {status === 'wrong' && (
        <SolutionPanel item={fromMath(question)} buttonRef={continueRef} onContinue={() => goNext(answered)}>
          Jawapan betul: <span className="font-extrabold text-[color:var(--color-duo-green-dark)]">{question.answer}</span>
          <br />
          {question.solution}
        </SolutionPanel>
      )}
    </div>
  )
}
