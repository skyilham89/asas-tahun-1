import { useCallback, useEffect, useRef, useState } from 'react'
import type { SubjectModule, SubjectQuestion } from '../data/subjects/types'
import { generateSubjectQuiz, getSubjectUnit, soundDuration } from '../data/subjects'
import { autoPlay, playCorrect, playNotes, playTap, playWrong, speak, speakEnglish, stopSpeaking } from '../lib/audio'
import { langOf, useQuizA11y } from '../lib/a11y'
import { SoundButton } from '../components/SoundButton'
import { scrollBehavior } from '../lib/motion'
import { SpeakerButton } from '../components/SpeakerButton'
import { Confetti } from '../components/Confetti'
import { StarCounter } from '../components/StarCounter'
import { HintPanel, PRAISE_SECOND_TRY, SolutionPanel, TRIED_CLS } from '../components/Feedback'
import { ConfirmQuitDialog } from '../components/ConfirmQuitDialog'
import { BackButton } from './ProfileScreen'
import { useBackGuard } from '../lib/backGuard'
import { canTryAgain, useSecondTry } from '../lib/coach'
import { fromSubject, type ReviewItem } from '../lib/review'

const QUESTION_COUNT = 8

export interface SubjectResult {
  moduleId: string
  level: number
  total: number
  correct: number
}

type Status = 'answering' | 'correct' | 'wrong'

export function SubjectQuizScreen({
  mod,
  level,
  onFinish,
  onWrong,
  onQuit,
}: {
  mod: SubjectModule
  level: number
  onFinish: (r: SubjectResult) => void
  /** Simpan soalan silap untuk Ulang Kaji. */
  onWrong: (item: ReviewItem) => void
  onQuit: () => void
}) {
  const unit = getSubjectUnit(mod, level)
  const [questions] = useState<SubjectQuestion[]>(() => generateSubjectQuiz(mod, level, QUESTION_COUNT))
  const [qi, setQi] = useState(0)
  const correctRef = useRef(0)
  const [status, setStatus] = useState<Status>('answering')
  const [selected, setSelected] = useState<string | null>(null)
  const [showConfetti, setShowConfetti] = useState(false)
  const [confirmQuit, setConfirmQuit] = useState(false)
  const continueRef = useRef<HTMLButtonElement>(null)
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const total = questions.length
  const q = questions[qi]
  const { tried, hint, offer } = useSecondTry(qi, status === 'answering')
  const say = useCallback((t: string) => (mod.lang === 'en' ? speakEnglish(t) : speak(t)), [mod.lang])

  const finish = useCallback(() => {
    stopSpeaking()
    onFinish({ moduleId: mod.id, level, total, correct: correctRef.current })
  }, [mod.id, level, onFinish, total])

  // Set semula keadaan setiap soalan. Soalan "dengar" mainkan bunyi dahulu,
  // kemudian baca arahan selepas bunyi tamat; yang lain terus dibaca.
  useEffect(() => {
    setStatus('answering')
    setSelected(null)
    if (!q) return
    const timers: ReturnType<typeof setTimeout>[] = []
    if (q.kind === 'dengar') {
      timers.push(setTimeout(() => autoPlay(() => playNotes(q.sound)), 350))
      timers.push(setTimeout(() => autoPlay(() => say(q.speak)), 350 + soundDuration(q.sound) * 1000 + 400))
    } else {
      timers.push(setTimeout(() => autoPlay(() => say(q.speak)), 350))
    }
    return () => timers.forEach(clearTimeout)
  }, [qi, q, say])

  useEffect(
    () => () => {
      if (advanceTimer.current) clearTimeout(advanceTimer.current)
    },
    [],
  )

  // Pastikan panel maklum balas & butang "Teruskan" kelihatan pada skrin kecil.
  useEffect(() => {
    if (status !== 'wrong') return
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: scrollBehavior() })
    continueRef.current?.focus({ preventScroll: true })
  }, [status])

  useQuizA11y(qi, status === 'correct' ? (hint ? PRAISE_SECOND_TRY : 'Betul! Pandai!') : status === 'wrong' ? `Belum tepat. ${q?.solution ?? ''}` : hint && `Hampir! ${hint.text}`, status === 'wrong' ? mod.lang : undefined)
  useBackGuard(requestQuit)

  if (!q || !unit) return null

  function goNext() {
    if (qi + 1 >= total) {
      finish()
      return
    }
    setShowConfetti(false)
    setQi((i) => i + 1)
    window.scrollTo({ top: 0 })
  }

  function requestQuit() {
    stopSpeaking()
    // Belum jawab apa-apa — tiada kemajuan untuk hilang, terus keluar.
    if (qi === 0 && status === 'answering') {
      onQuit()
      return
    }
    setConfirmQuit(true)
  }

  function answer(choice: string) {
    if (status !== 'answering') return
    stopSpeaking()
    if (choice === q.answer) {
      playCorrect()
      setSelected(choice)
      setStatus('correct')
      // Bintang hanya untuk cubaan pertama, supaya markah kekal jujur.
      if (!hint) correctRef.current += 1
      setShowConfetti(true)
      advanceTimer.current = setTimeout(goNext, 1300)
    } else {
      playWrong()
      const item = fromSubject(mod, q, level)
      if (!hint) {
        onWrong(item)
        if (canTryAgain(item)) {
          offer(item, choice)
          return
        }
      }
      setSelected(choice)
      setStatus('wrong')
    }
  }

  const progressPct = ((qi + (status !== 'answering' ? 1 : 0)) / total) * 100
  const options = q.kind === 'sort' ? q.bins : q.choices
  const emojiOnly = options.every((c) => [...c].length <= 3)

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
            <div className="duo-fill" style={{ width: `${progressPct}%`, background: 'var(--color-duo-green-bright)' }} />
          </div>
        </div>
        <StarCounter count={correctRef.current} />
        <div className="duo-chip text-lg text-[color:var(--color-duo-green-dark)]">
          {qi + 1}/{total}
        </div>
      </div>

      <h1 className="text-center text-lg font-extrabold text-slate-600" lang={mod.lang}>
        {mod.emoji} {unit.subtitle}
      </h1>

      {/* Kad soalan */}
      <div key={qi} className="quiz-card duo-card animate-pop-in flex flex-1 flex-col items-center justify-center gap-5 p-6">
        <div className="flex items-center gap-3">
          <div className="text-center">
            <h2 data-question lang={mod.lang} className="text-xl font-extrabold text-slate-800 sm:text-2xl">{q.prompt}</h2>
            {q.hint && <p className="mt-1 text-base font-bold text-slate-500">{q.hint}</p>}
          </div>
          <SpeakerButton text={q.speak} onSpeak={say} />
        </div>

        {q.kind === 'dengar' && (
          <button
            onClick={() => playNotes(q.sound)}
            aria-label="Main bunyi semula"
            className="duo-btn duo-btn-lg duo-purple h-24 w-24 !rounded-full text-5xl"
          >
            🎵
          </button>
        )}
        {q.kind === 'pilih' && q.glyph && (
          <div lang={langOf(q.glyph, mod.lang)} className={`text-7xl font-bold text-slate-800 sm:text-8xl ${mod.glyphClass ?? ''}`}>{q.glyph}</div>
        )}
        {q.kind === 'pilih' && q.image && <div className="text-7xl sm:text-8xl">{q.image}</div>}
        {q.kind === 'sort' && (
          <div className="flex flex-col items-center gap-1">
            <div className="text-7xl sm:text-8xl">{q.image}</div>
            <div className="max-w-sm text-center text-xl font-extrabold text-slate-600" lang={mod.lang}>{q.itemLabel}</div>
          </div>
        )}

        {/* Pilihan jawapan */}
        <div
          className={`quiz-answers grid w-full max-w-md gap-3 ${
            options.length === 3 ? (emojiOnly ? 'grid-cols-3' : 'grid-cols-1') : 'grid-cols-2'
          }`}
        >
          {options.map((choice) => {
            const isAnswer = choice === q.answer
            const isPicked = choice === selected
            let cls = q.kind === 'sort' ? 'duo-btn duo-blue' : 'duo-btn duo-green'
            if (status !== 'answering') {
              if (isAnswer) cls = `duo-btn duo-green ${status === 'correct' ? 'animate-correct' : ''}`
              else if (isPicked) cls = 'duo-btn duo-red animate-shake'
              else cls = 'rounded-2xl bg-slate-100 text-slate-500'
            } else if (choice === tried) cls = TRIED_CLS
            return (
              <button
                key={choice}
                lang={langOf(choice, mod.lang)}
                onClick={() => {
                  playTap()
                  answer(choice)
                }}
                disabled={status !== 'answering' || choice === tried}
                className={`px-4 py-5 font-extrabold ${emojiOnly ? 'text-5xl sm:text-6xl' : 'text-lg sm:text-xl'} ${cls}`}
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
          {hint ? `💪 ${PRAISE_SECOND_TRY}` : '🎉 Betul! Pandai!'} 🌟
        </div>
      )}
      {status === 'answering' && hint && <HintPanel hint={hint} />}
      {status === 'wrong' && <SolutionPanel item={fromSubject(mod, q, level)} buttonRef={continueRef} onContinue={goNext} />}
    </div>
  )
}
