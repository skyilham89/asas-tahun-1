import { useEffect, useRef, useState } from 'react'
import { getWritingUnit, maxTraceMistakes, pickWritingItems } from '../data/writing'
import { autoPlay, playCorrect, playTap, playWrong, speak, stopSpeaking } from '../lib/audio'
import { useQuizA11y } from '../lib/a11y'
import { SoundButton } from '../components/SoundButton'
import { scrollBehavior } from '../lib/motion'
import { TraceBoard } from '../components/TraceBoard'
import { SpeakerButton } from '../components/SpeakerButton'
import { Confetti } from '../components/Confetti'
import { StarCounter } from '../components/StarCounter'
import { ConfirmQuitDialog } from '../components/ConfirmQuitDialog'
import { BackButton } from './ProfileScreen'
import { useBackGuard } from '../lib/backGuard'
import { fromWriting, type ReviewItem } from '../lib/review'

const ITEM_COUNT = 6

export interface WritingResult {
  level: number
  total: number
  correct: number
}

type Status = 'tracing' | 'good' | 'retry'

/** Cabaran: tulis tanpa anak panah. Terlalu banyak tersasar → digalakkan cuba semula. */
export function WritingQuizScreen({
  level,
  onFinish,
  onWrong,
  onQuit,
}: {
  level: number
  onFinish: (r: WritingResult) => void
  /** Simpan soalan silap untuk Ulang Kaji. */
  onWrong: (item: ReviewItem) => void
  onQuit: () => void
}) {
  const unit = getWritingUnit(level)
  const [items] = useState(() => pickWritingItems(level, ITEM_COUNT))
  const [qi, setQi] = useState(0)
  const [attempt, setAttempt] = useState(0)
  const [help, setHelp] = useState(false)
  const [status, setStatus] = useState<Status>('tracing')
  const [confirmQuit, setConfirmQuit] = useState(false)
  const correct = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const retryRef = useRef<HTMLButtonElement>(null)
  const item = items[qi]

  useEffect(() => {
    if (!item) return
    const t = setTimeout(() => autoPlay(() => speak(item.speak)), 350)
    return () => clearTimeout(t)
  }, [item])

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current)
      stopSpeaking()
    },
    [],
  )

  // Pastikan butang pilihan kelihatan pada skrin kecil.
  useEffect(() => {
    if (status !== 'retry') return
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: scrollBehavior() })
    retryRef.current?.focus({ preventScroll: true })
  }, [status])

  useQuizA11y(`${qi}-${attempt}`, status === 'good' ? 'Cantik tulisan kamu!' : status === 'retry' ? 'Hampir! Ikut garisan perlahan-lahan.' : null)
  useBackGuard(requestQuit)

  if (!unit || !item) return null

  function next() {
    if (qi + 1 >= items.length) {
      onFinish({ level, total: items.length, correct: correct.current })
      return
    }
    setStatus('tracing')
    setHelp(false)
    setAttempt(0)
    setQi((i) => i + 1)
    window.scrollTo({ top: 0 })
  }

  function complete(mistakes: number) {
    stopSpeaking()
    if (mistakes <= maxTraceMistakes(item.glyph)) {
      playCorrect()
      correct.current += 1
      setStatus('good')
      timer.current = setTimeout(next, 1400)
    } else {
      playWrong()
      setStatus('retry')
      onWrong(fromWriting(item, level))
    }
  }

  function requestQuit() {
    stopSpeaking()
    if (qi === 0 && status === 'tracing') onQuit()
    else {
      // Jangan bertukar soalan di belakang dialog.
      if (timer.current) clearTimeout(timer.current)
      setConfirmQuit(true)
    }
  }

  return (
    <div className="page page-quiz relative flex min-h-full flex-col gap-4 bg-[color:var(--color-duo-snow)] p-5">
      {status === 'good' && <Confetti pieces={20} />}
      {confirmQuit && (
        <ConfirmQuitDialog
          onStay={() => {
            setConfirmQuit(false)
            if (status === 'good') timer.current = setTimeout(next, 600)
          }}
          onQuit={onQuit}
        />
      )}

      <div className="flex items-center gap-2 sm:gap-3">
        <BackButton onClick={requestQuit} />
        <SoundButton />
        <div className="duo-track h-5 flex-1">
          <div className="duo-fill" style={{ width: `${((qi + (status !== 'tracing' && status !== 'retry' ? 1 : 0)) / items.length) * 100}%` }} />
        </div>
        <StarCounter count={correct.current} />
        <div className="duo-chip text-lg text-[color:var(--color-duo-green-dark)]">
          {qi + 1}/{items.length}
        </div>
      </div>

      <h1 className="sr-only">✏️ {unit.subtitle}</h1>
      <div key={qi} className="quiz-card trace-card duo-card animate-pop-in flex flex-1 flex-col items-center justify-center gap-4 p-4">
        <div className="flex items-center gap-3">
          <div className="text-center">
            <h2 data-question className="text-2xl font-extrabold text-slate-800">
              {item.title} {item.emoji}
            </h2>
            <p className="font-bold text-slate-600">Tulis dengan jari kamu</p>
          </div>
          <SpeakerButton text={item.speak} />
        </div>

        <div className="quiz-answers flex w-full justify-center">
          <TraceBoard
            key={`${item.id}-${attempt}`}
            glyph={item.glyph}
            ruled={unit.ruled}
            guided={help}
            demo={0}
            label={item.title}
            onComplete={complete}
          />
        </div>

        {status === 'tracing' && (
          <div className="grid w-full max-w-md grid-cols-2 gap-3">
            <button
              onClick={() => {
                playTap()
                setHelp(true)
              }}
              disabled={help}
              className="duo-btn duo-white px-3 py-3 text-lg"
            >
              💡 Bantuan
            </button>
            <button
              onClick={() => {
                playTap()
                next()
              }}
              className="duo-btn duo-white px-3 py-3 text-lg"
            >
              Langkau ➡️
            </button>
          </div>
        )}
      </div>

      {status === 'good' && (
        <div className="quiz-praise animate-pop-in rounded-3xl bg-[#d7ffb8] p-4 text-center text-2xl font-extrabold text-[color:var(--color-duo-green-dark)]">
          🎉 Cantik tulisan kamu! 🌟
        </div>
      )}
      {status === 'retry' && (
        <div className="animate-pop-in flex flex-col gap-3 rounded-3xl bg-[#fff0d6] p-5">
          <div className="text-center text-xl font-extrabold text-slate-700">Hampir! Ikut garisan perlahan-lahan 💪</div>
          <div className="grid grid-cols-2 gap-3">
            <button
              ref={retryRef}
              onClick={() => {
                playTap()
                setHelp(true)
                setAttempt((a) => a + 1)
                setStatus('tracing')
              }}
              className="duo-btn duo-orange py-4 text-lg"
            >
              🔄 Cuba semula
            </button>
            <button
              onClick={() => {
                playTap()
                next()
              }}
              className="duo-btn duo-white py-4 text-lg"
            >
              Teruskan ➡️
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
