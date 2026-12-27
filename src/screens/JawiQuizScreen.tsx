import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { generateJawiQuiz, getJawiUnit, type JawiQuestion } from '../data/jawi'
import { autoPlay, playCorrect, playWrong, playTap, speak, stopSpeaking } from '../lib/audio'
import { useQuizA11y } from '../lib/a11y'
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
import { fromJawi, type ReviewItem } from '../lib/review'

const QUESTION_COUNT = 8

export interface JawiResult {
  level: number
  total: number
  correct: number
}

type Status = 'answering' | 'correct' | 'wrong'

export function JawiQuizScreen({
  level,
  onFinish,
  onWrong,
  onQuit,
}: {
  level: number
  onFinish: (r: JawiResult) => void
  /** Simpan soalan silap untuk Ulang Kaji. */
  onWrong: (item: ReviewItem) => void
  onQuit: () => void
}) {
  const unit = getJawiUnit(level)
  const [questions] = useState<JawiQuestion[]>(() => generateJawiQuiz(level, QUESTION_COUNT))
  const [qi, setQi] = useState(0)
  const correctRef = useRef(0)
  const [status, setStatus] = useState<Status>('answering')
  const [selected, setSelected] = useState<string | null>(null)
  const [showConfetti, setShowConfetti] = useState(false)
  const [confirmQuit, setConfirmQuit] = useState(false)
  const continueRef = useRef<HTMLButtonElement>(null)
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const total = Math.min(QUESTION_COUNT, questions.length)
  const q = questions[qi]
  const { tried, hint, offer } = useSecondTry(qi, status === 'answering')

  const finish = useCallback(() => {
    stopSpeaking()
    onFinish({ level, total, correct: correctRef.current })
  }, [level, onFinish, total])

  // Set semula keadaan + baca soalan secara automatik.
  useEffect(() => {
    setStatus('answering')
    setSelected(null)
    if (!q) return
    const t = setTimeout(() => autoPlay(() => speak(q.speak)), 350)
    return () => clearTimeout(t)
  }, [qi, q])

  useEffect(
    () => () => {
      if (advanceTimer.current) clearTimeout(advanceTimer.current)
    },
    [],
  )

  // Pastikan panel maklum balas & butang "Teruskan" kelihatan pada skrin kecil.
  useEffect(() => {
    if (status !== 'wrong') return
    // Skrol ke hujung dokumen (bukan scrollIntoView — animasi pop-in bermula pada skala 0.6
    // jadi butang nampak seolah-olah sudah dalam paparan).
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: scrollBehavior() })
    continueRef.current?.focus({ preventScroll: true })
  }, [status])

  useQuizA11y(qi, status === 'correct' ? (hint ? PRAISE_SECOND_TRY : 'Betul! Pandai!') : status === 'wrong' ? `Belum tepat. ${q?.solution ?? ''}` : hint && `Hampir! ${hint.text}`)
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

  function markCorrect() {
    playCorrect()
    setStatus('correct')
    // Bintang hanya untuk cubaan pertama, supaya markah kekal jujur.
    if (!hint) correctRef.current += 1
    setShowConfetti(true)
    advanceTimer.current = setTimeout(goNext, 1300)
  }

  function markWrong(choice?: string) {
    playWrong()
    const item = fromJawi(q, level)
    if (!hint) {
      onWrong(item)
      if (canTryAgain(item)) {
        offer(item, choice)
        return
      }
    }
    setSelected(choice ?? null)
    setStatus('wrong')
  }

  function answerChoice(choice: string, answer: string) {
    if (status !== 'answering') return
    stopSpeaking()
    if (choice === answer) {
      setSelected(choice)
      markCorrect()
    } else markWrong(choice)
  }

  const progressPct = ((qi + (status !== 'answering' ? 1 : 0)) / total) * 100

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

      <h1 className="text-center text-lg font-extrabold text-slate-600">✍️ {unit.subtitle}</h1>

      {/* Kad soalan */}
      <div key={qi} className="quiz-card duo-card animate-pop-in flex flex-1 flex-col items-center justify-center gap-5 p-6">
        <div className="flex items-center gap-3">
          <h2 data-question className="text-center text-xl font-extrabold text-slate-800">{q.prompt}</h2>
          <SpeakerButton text={q.speak} />
        </div>

        {q.kind === 'padan' && (
          <>
            <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-[color:var(--color-duo-snow)] text-6xl font-extrabold text-slate-700">
              {q.rumi}
            </div>
            <JawiChoiceGrid choices={q.choices} answer={q.answer} selected={selected} tried={tried} status={status} onPick={(c) => answerChoice(c, q.answer)} />
          </>
        )}

        {q.kind === 'dengar' && (
          <>
            <button onClick={() => speak(q.speak)} className="text-7xl transition active:scale-90" aria-label="Dengar bunyi">
              👂
            </button>
            <p className="text-base font-bold text-slate-600">Ketik 👂 untuk dengar semula</p>
            <JawiChoiceGrid choices={q.choices} answer={q.answer} selected={selected} tried={tried} status={status} onPick={(c) => answerChoice(c, q.answer)} />
          </>
        )}

        {q.kind === 'pilih' && (
          <>
            <div className="text-8xl">{q.image}</div>
            <JawiChoiceGrid choices={q.choices} answer={q.answer} selected={selected} tried={tried} status={status} onPick={(c) => answerChoice(c, q.answer)} />
          </>
        )}

        {q.kind === 'asing' && (
          <AsingCard q={q} selected={selected} status={status} onPick={(c) => answerChoice(c, q.answer)} />
        )}

        {q.kind === 'sambung' && (
          <SambungCard key={`${qi}-${hint ? 2 : 1}`} q={q} status={status} onCorrect={markCorrect} onWrong={() => markWrong()} />
        )}
      </div>

      {/* Maklum balas */}
      {status === 'correct' && (
        <div className="quiz-praise animate-pop-in rounded-3xl bg-[#d7ffb8] p-4 text-center text-2xl font-extrabold text-[color:var(--color-duo-green-dark)]">
          {hint ? `💪 ${PRAISE_SECOND_TRY}` : '🎉 Betul! Pandai!'} 🌟
        </div>
      )}
      {status === 'answering' && hint && <HintPanel hint={hint} />}
      {status === 'wrong' && <SolutionPanel item={fromJawi(q, level)} buttonRef={continueRef} onContinue={goNext} />}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Grid pilihan jawapan Jawi (glif besar, font naskh)
// ---------------------------------------------------------------------------
function JawiChoiceGrid({
  choices,
  answer,
  selected,
  tried,
  status,
  onPick,
}: {
  choices: string[]
  answer: string
  selected: string | null
  /** Pilihan salah pada cubaan pertama. */
  tried: string | null
  status: Status
  onPick: (c: string) => void
}) {
  return (
    <div className="quiz-answers grid w-full max-w-md grid-cols-2 gap-3">
      {choices.map((choice) => {
        const isAnswer = choice === answer
        const isPicked = choice === selected
        let cls = 'duo-btn duo-green'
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
              onPick(choice)
            }}
            disabled={status !== 'answering' || choice === tried}
            lang="ms-Arab"
            className={`jawi px-4 py-5 text-5xl font-bold sm:text-6xl ${cls}`}
          >
            {choice}
          </button>
        )
      })}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Aktiviti "asing": tunjuk satu huruf Jawi, pilih kumpulan yang betul.
// ---------------------------------------------------------------------------
function AsingCard({
  q,
  selected,
  status,
  onPick,
}: {
  q: Extract<JawiQuestion, { kind: 'asing' }>
  selected: string | null
  status: Status
  onPick: (c: string) => void
}) {
  return (
    <>
      <div className="flex flex-col items-center gap-1">
        <div lang="ms-Arab" className="jawi text-8xl font-bold text-[color:var(--color-duo-green-dark)]">{q.letter}</div>
        <div className="text-xl font-extrabold text-slate-600">{q.rumi}</div>
      </div>
      <div className="quiz-answers grid w-full max-w-md grid-cols-2 gap-3">
        {q.bins.map((bin) => {
          const isAnswer = bin === q.answer
          const isPicked = bin === selected
          let cls = 'duo-btn duo-blue'
          if (status !== 'answering') {
            if (isAnswer) cls = `duo-btn duo-green ${status === 'correct' ? 'animate-correct' : ''}`
            else if (isPicked) cls = 'duo-btn duo-red animate-shake'
            else cls = 'rounded-2xl bg-slate-100 text-slate-500'
          }
          return (
            <button
              key={bin}
              onClick={() => {
                playTap()
                onPick(bin)
              }}
              disabled={status !== 'answering'}
              className={`px-4 py-6 text-lg font-extrabold sm:text-xl ${cls}`}
            >
              {bin}
            </button>
          )
        })}
      </div>
    </>
  )
}

// ---------------------------------------------------------------------------
// Aktiviti "sambung": ketik kepingan ikut turutan betul. Teks Jawi bercantum
// secara automatik (RTL) apabila huruf digabungkan — jadi murid nampak bentuk
// sambungan berubah seperti dalam penulisan sebenar.
// ---------------------------------------------------------------------------
function SambungCard({
  q,
  status,
  onCorrect,
  onWrong,
}: {
  q: Extract<JawiQuestion, { kind: 'sambung' }>
  status: Status
  onCorrect: () => void
  onWrong: () => void
}) {
  // Kocok kepingan untuk paparan (sekali sahaja per soalan).
  const shuffled = useMemo(() => {
    const arr = q.pieces.map((str, id) => ({ str, id }))
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[arr[i], arr[j]] = [arr[j], arr[i]]
    }
    return arr
  }, [q])

  // Simpan id kepingan yang ditekan ikut turutan.
  const [picks, setPicks] = useState<number[]>([])

  const assembled = picks.map((id) => q.pieces[id]).join('')

  function pick(id: number) {
    if (status !== 'answering') return
    stopSpeaking()
    playTap()
    const next = [...picks, id]
    setPicks(next)
    if (next.length === q.pieces.length) {
      const word = next.map((i) => q.pieces[i]).join('')
      if (word === q.answer) onCorrect()
      else onWrong()
    }
  }

  function undo() {
    if (status !== 'answering') return
    playTap()
    setPicks((p) => p.slice(0, -1))
  }

  return (
    <>
      <div className="flex flex-col items-center gap-1">
        <div className="text-7xl">{q.image}</div>
        <div className="text-lg font-extrabold text-[color:var(--color-duo-blue)]">{q.rumiMeaning}</div>
      </div>

      {/* Ruang jawapan (RTL) */}
      <div lang="ms-Arab" aria-live="polite" className="jawi flex min-h-[5rem] w-full max-w-md items-center justify-center rounded-3xl border-4 border-dashed border-[color:var(--color-duo-swan)] bg-[color:var(--color-duo-snow)] px-4 text-6xl font-bold text-slate-800 sm:text-7xl">
        {assembled || <span className="text-3xl text-slate-300">…</span>}
      </div>

      {/* Kepingan untuk dipilih */}
      <div className="quiz-answers flex flex-wrap items-center justify-center gap-3">
        {shuffled.map(({ str, id }) => {
          const used = picks.includes(id)
          return (
            <button
              key={id}
              onClick={() => pick(id)}
              disabled={used || status !== 'answering'}
              lang="ms-Arab"
              className={`jawi px-5 py-4 text-5xl font-bold sm:text-6xl ${
                used ? 'rounded-2xl bg-slate-100 text-slate-300' : 'duo-btn duo-green'
              }`}
            >
              {str}
            </button>
          )
        })}
      </div>

      {picks.length > 0 && status === 'answering' && (
        <button onClick={undo} className="duo-btn duo-white px-5 py-2 text-base">
          ↩️ Padam satu
        </button>
      )}
    </>
  )
}
