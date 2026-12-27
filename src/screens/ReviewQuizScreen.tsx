import { useCallback, useEffect, useRef, useState } from 'react'
import type { Profile } from '../types'
import { buildReviewSession, findWriting, subjectLabel, type ReviewItem } from '../lib/review'
import { maxTraceMistakes } from '../data/writing'
import { soundDuration } from '../data/subjects'
import { autoPlay, playCorrect, playNotes, playTap, playWrong, speak, speakEnglish, stopSpeaking } from '../lib/audio'
import { langOf, useQuizA11y } from '../lib/a11y'
import { SoundButton } from '../components/SoundButton'
import { scrollBehavior } from '../lib/motion'
import { QuestionVisualView } from '../components/Visuals'
import { syllableColor } from '../components/SyllableWord'
import { TraceBoard } from '../components/TraceBoard'
import { SpeakerButton } from '../components/SpeakerButton'
import { Confetti } from '../components/Confetti'
import { StarCounter } from '../components/StarCounter'
import { HintPanel, PRAISE_SECOND_TRY, SolutionPanel, TRIED_CLS } from '../components/Feedback'
import { ConfirmQuitDialog } from '../components/ConfirmQuitDialog'
import { LabelCard } from './ScienceQuizScreen'
import { BackButton } from './ProfileScreen'
import { useBackGuard } from '../lib/backGuard'
import { canTryAgain, useSecondTry } from '../lib/coach'

export interface ReviewResult {
  total: number
  correct: number
}

type Status = 'answering' | 'correct' | 'wrong'

export function ReviewQuizScreen({
  profile,
  onAnswer,
  onFinish,
  onQuit,
}: {
  profile: Profile
  onAnswer: (item: ReviewItem, right: boolean) => void
  onFinish: (r: ReviewResult) => void
  onQuit: () => void
}) {
  // Sesi dibina sekali sahaja; jawapan mengubah profil tetapi bukan sesi semasa.
  const [items] = useState(() => buildReviewSession(profile))
  const [qi, setQi] = useState(0)
  const [status, setStatus] = useState<Status>('answering')
  const [selected, setSelected] = useState<string | null>(null)
  const [confirmQuit, setConfirmQuit] = useState(false)
  const correct = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const continueRef = useRef<HTMLButtonElement>(null)

  const q = items[qi]
  const { tried, hint, offer } = useSecondTry(qi, status === 'answering')
  const total = items.length

  const say = useCallback(() => {
    if (!q) return
    if (q.lang === 'en') speakEnglish(q.speak)
    else speak(q.speak, q.speakParts)
  }, [q])

  // Baca soalan secara automatik; soalan bunyi dimainkan dahulu.
  useEffect(() => {
    if (!q) return
    const timers: ReturnType<typeof setTimeout>[] = []
    if (q.body.kind === 'sound') {
      const { notes } = q.body
      timers.push(setTimeout(() => autoPlay(() => playNotes(notes)), 350))
      timers.push(setTimeout(() => autoPlay(say), 750 + soundDuration(notes) * 1000))
    } else {
      timers.push(setTimeout(() => autoPlay(say), 350))
    }
    return () => timers.forEach(clearTimeout)
  }, [q, say])

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
      stopSpeaking()
    },
    [],
  )

  // Pastikan panel maklum balas & butang "Teruskan" kelihatan pada skrin kecil.
  useEffect(() => {
    if (status !== 'wrong') return
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: scrollBehavior() })
    continueRef.current?.focus({ preventScroll: true })
  }, [status])

  useQuizA11y(qi, status === 'correct' ? (hint ? PRAISE_SECOND_TRY : 'Betul! Pandai!') : status === 'wrong' ? `Belum tepat. ${q?.solution ?? ''}` : hint && `Hampir! ${hint.text}`, status === 'wrong' ? q?.lang : undefined)
  useBackGuard(requestQuit)

  if (!q) return null

  function goNext() {
    if (qi + 1 >= total) {
      onFinish({ total, correct: correct.current })
      return
    }
    setStatus('answering')
    setSelected(null)
    setQi((i) => i + 1)
    window.scrollTo({ top: 0 })
  }

  function mark(right: boolean) {
    if (status !== 'answering') return
    stopSpeaking()
    // Hanya cubaan pertama dikira (bintang & senarai silap).
    if (!hint) onAnswer(q, right)
    if (right) {
      playCorrect()
      if (!hint) correct.current += 1
      setStatus('correct')
      timer.current = setTimeout(goNext, 1300)
    } else {
      playWrong()
      setStatus('wrong')
    }
  }

  function pick(choice: string) {
    if (status !== 'answering') return
    if (choice !== q.answer && !hint && canTryAgain(q)) {
      stopSpeaking()
      playWrong()
      onAnswer(q, false)
      offer(q, choice)
      return
    }
    setSelected(choice)
    mark(choice === q.answer)
  }

  function requestQuit() {
    stopSpeaking()
    if (qi === 0 && status === 'answering') {
      onQuit()
      return
    }
    // Jangan bertukar soalan di belakang dialog.
    if (timer.current) clearTimeout(timer.current)
    setConfirmQuit(true)
  }

  const { body } = q
  const trace = body.kind === 'trace' ? findWriting(body.itemId) : undefined
  const emojiOnly = q.choices.every((c) => [...c].length <= 3)
  const gridCols = q.choices.length === 3 ? (emojiOnly ? 'grid-cols-3' : 'grid-cols-1') : 'grid-cols-2'
  const textSize = q.jawiChoices
    ? 'jawi text-5xl'
    : emojiOnly
      ? 'text-4xl sm:text-5xl'
      : q.choices.some((c) => c.length > 14)
        ? 'text-lg sm:text-xl'
        : 'text-2xl'

  return (
    <div className="page page-quiz relative flex min-h-full flex-col gap-4 bg-[color:var(--color-duo-snow)] p-5">
      {status === 'correct' && <Confetti pieces={20} />}
      {confirmQuit && (
        <ConfirmQuitDialog
          onStay={() => {
            setConfirmQuit(false)
            if (status === 'correct') timer.current = setTimeout(goNext, 600)
          }}
          onQuit={onQuit}
        />
      )}

      <div className="flex items-center gap-2 sm:gap-3">
        <BackButton onClick={requestQuit} />
        <SoundButton />
        <div className="duo-track h-5 flex-1">
          <div className="duo-fill" style={{ width: `${((qi + (status !== 'answering' ? 1 : 0)) / total) * 100}%`, background: 'var(--color-duo-yellow)' }} />
        </div>
        <StarCounter count={correct.current} />
        <div className="duo-chip text-lg text-[color:var(--color-duo-green-dark)]">
          {qi + 1}/{total}
        </div>
      </div>

      <h1 className="sr-only">Ulang Kaji Harian</h1>
      <div className="flex flex-wrap items-center justify-center gap-2 text-lg font-extrabold text-slate-600">
        {subjectLabel(q.subject)}
        {q.retry && <span className="rounded-full bg-[color:var(--color-duo-yellow)] px-3 py-1 text-sm text-slate-700">💪 Cuba lagi</span>}
      </div>

      <div key={qi} className="quiz-card duo-card animate-pop-in flex flex-1 flex-col items-center justify-center gap-5 p-5">
        <div className="flex items-center gap-3">
          <div className="text-center">
            <h2 data-question lang={q.lang} className="text-xl font-extrabold text-slate-800 sm:text-2xl">{q.prompt}</h2>
            {q.hint && <p className="mt-1 text-base font-bold text-slate-600">{q.hint}</p>}
          </div>
          {body.kind !== 'listen' && <SpeakerButton text={q.speak} onSpeak={say} />}
        </div>

        {body.kind === 'visual' && body.visual.kind !== 'none' && <QuestionVisualView visual={body.visual} />}
        {body.kind === 'picture' && (
          <div className="flex flex-col items-center gap-1">
            {body.glyph && <div lang={langOf(body.glyph, q.lang, q.subject === 'jawi' ? 'ms-Arab' : 'ar')} className={`text-7xl font-bold text-slate-800 ${body.glyphClass ?? ''}`}>{body.glyph}</div>}
            {body.image && <div className="text-7xl sm:text-8xl">{body.image}</div>}
            {body.caption && <div className="max-w-sm text-center text-xl font-extrabold text-slate-600" lang={q.lang}>{body.caption}</div>}
          </div>
        )}
        {body.kind === 'sound' && (
          <button
            onClick={() => playNotes(body.notes)}
            aria-label="Main bunyi semula"
            className="duo-btn duo-btn-lg duo-purple h-24 w-24 !rounded-full text-5xl"
          >
            🎵
          </button>
        )}
        {body.kind === 'listen' && (
          <button onClick={say} aria-label="Dengar semula" className="duo-btn duo-btn-lg duo-purple h-24 w-24 !rounded-full text-5xl">
            👂
          </button>
        )}
        {body.kind === 'passage' && (
          <div className="space-y-1 rounded-2xl bg-violet-50 p-4 text-center">
            <div className="text-5xl">{body.image}</div>
            {body.sentences.map((s, i) => (
              <p key={i} className="text-lg font-bold text-slate-700">
                {s}
              </p>
            ))}
          </div>
        )}
        {body.kind === 'gap' && (
          <>
            <div className="text-7xl">{body.image}</div>
            <div className="flex items-center gap-1 text-5xl font-extrabold">
              {body.syllables.map((s, i) =>
                i === body.missing ? (
                  <span key={i} className="mx-1 flex h-14 w-16 items-center justify-center rounded-2xl bg-yellow-200 text-3xl" role="img" aria-label="suku kata yang hilang">
                    ❓
                  </span>
                ) : (
                  <span key={i} className={syllableColor(i)}>
                    {s}
                  </span>
                ),
              )}
            </div>
          </>
        )}
        {body.kind === 'label' && (
          <LabelCard q={body.q} letterOf={body.letterOf} choices={q.choices} answer={q.answer} selected={selected} tried={tried} status={status} onPick={pick} />
        )}
        {trace && (
          <>
            <div className="quiz-answers flex w-full justify-center">
              <TraceBoard
                glyph={trace.item.glyph}
                ruled={trace.unit.ruled}
                guided={q.retry}
                demo={0}
                label={trace.item.title}
                onComplete={(m) => mark(m <= maxTraceMistakes(trace.item.glyph))}
              />
            </div>
            {status === 'answering' && (
              <button
                onClick={() => {
                  playTap()
                  goNext()
                }}
                className="duo-btn duo-white px-5 py-3 text-lg"
              >
                Langkau ➡️
              </button>
            )}
          </>
        )}

        {body.kind !== 'label' && q.choices.length > 0 && (
          <div className={`quiz-answers grid w-full max-w-md gap-3 ${gridCols}`}>
            {q.choices.map((choice) => {
              let cls = 'duo-btn duo-blue'
              if (status !== 'answering') {
                if (choice === q.answer) cls = `duo-btn duo-green ${status === 'correct' ? 'animate-correct' : ''}`
                else if (choice === selected) cls = 'duo-btn duo-red animate-shake'
                else cls = 'rounded-2xl bg-slate-100 text-slate-500'
              } else if (choice === tried) cls = TRIED_CLS
              return (
                <button
                  key={choice}
                  lang={langOf(choice, q.lang, q.jawiChoices ? 'ms-Arab' : 'ar')}
                  onClick={() => {
                    playTap()
                    pick(choice)
                  }}
                  disabled={status !== 'answering' || choice === tried}
                  className={`px-3 py-5 font-extrabold ${textSize} ${cls}`}
                >
                  {choice}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {status === 'correct' && (
        <div className="quiz-praise animate-pop-in rounded-3xl bg-[#d7ffb8] p-4 text-center text-2xl font-extrabold text-[color:var(--color-duo-green-dark)]">
          {hint ? `💪 ${PRAISE_SECOND_TRY}` : '🎉 Betul! Pandai!'} 🌟
        </div>
      )}
      {status === 'answering' && hint && <HintPanel hint={hint} />}
      {status === 'wrong' && <SolutionPanel item={q} buttonRef={continueRef} onContinue={goNext} />}
    </div>
  )
}
