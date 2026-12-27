import { useCallback, useEffect, useRef, useState } from 'react'
import { generateReadingQuiz, type ReadingQuestion } from '../lib/readingGenerator'
import { getReadingLevel } from '../data/reading'
import { autoPlay, playCorrect, playWrong, playTap, speak, stopSpeaking } from '../lib/audio'
import { useQuizA11y } from '../lib/a11y'
import { SoundButton } from '../components/SoundButton'
import { scrollBehavior } from '../lib/motion'
import { syllableColor } from '../components/SyllableWord'
import { SpeakerButton } from '../components/SpeakerButton'
import { Confetti } from '../components/Confetti'
import { StarCounter } from '../components/StarCounter'
import { HintPanel, PRAISE_SECOND_TRY, SolutionPanel, TRIED_CLS } from '../components/Feedback'
import { ConfirmQuitDialog } from '../components/ConfirmQuitDialog'
import { BackButton } from './ProfileScreen'
import { useBackGuard } from '../lib/backGuard'
import { canTryAgain, useSecondTry } from '../lib/coach'
import { fromReading, type ReviewItem } from '../lib/review'

const QUESTION_COUNT = 6

export interface ReadingResult {
  level: number
  total: number
  correct: number
}

type Status = 'answering' | 'correct' | 'wrong'

export function ReadingQuizScreen({
  level,
  onFinish,
  onWrong,
  onQuit,
}: {
  level: number
  onFinish: (r: ReadingResult) => void
  /** Simpan soalan silap untuk Ulang Kaji. */
  onWrong: (item: ReviewItem) => void
  onQuit: () => void
}) {
  const data = getReadingLevel(level)
  const [questions] = useState<ReadingQuestion[]>(() => generateReadingQuiz(level, QUESTION_COUNT))
  const [qi, setQi] = useState(0)
  // Kiraan sebenar disimpan dalam ref supaya finish() sentiasa baca nilai terkini
  // (elak stale closure apabila soalan terakhir dijawab betul melalui pemasa).
  const correctRef = useRef(0)
  const [status, setStatus] = useState<Status>('answering')
  const [selected, setSelected] = useState<string | null>(null)
  const [showConfetti, setShowConfetti] = useState(false)
  const [confirmQuit, setConfirmQuit] = useState(false)
  const continueRef = useRef<HTMLButtonElement>(null)

  // Keadaan khas untuk aktiviti "susun suku kata".
  const [slots, setSlots] = useState<(number | null)[]>([])
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const q = questions[qi]
  const { tried, hint, offer } = useSecondTry(qi, status === 'answering')

  const finish = useCallback(() => {
    stopSpeaking()
    onFinish({ level, total: QUESTION_COUNT, correct: correctRef.current })
  }, [level, onFinish])

  // Set semula keadaan setiap soalan baharu; sediakan slot untuk aktiviti susun.
  useEffect(() => {
    setStatus('answering')
    setSelected(null)
    if (q?.kind === 'susun') setSlots(Array(q.word.syllables.length).fill(null))
  }, [qi, q])

  // Baca secara automatik untuk aktiviti yang memerlukan pendengaran.
  useEffect(() => {
    if (!q) return
    if (q.kind === 'dengar') {
      const t = setTimeout(() => autoPlay(() => speak(q.syllable)), 350)
      return () => clearTimeout(t)
    }
    if (q.kind === 'kefahaman') {
      const text = `${q.passage.sentences.join(' ')} ${q.passage.questions[q.qIndex].q}`
      const t = setTimeout(() => autoPlay(() => speak(text)), 350)
      return () => clearTimeout(t)
    }
  }, [qi, q])

  useEffect(() => () => {
    if (advanceTimer.current) clearTimeout(advanceTimer.current)
  }, [])

  // Pastikan panel maklum balas & butang "Teruskan" kelihatan pada skrin kecil.
  useEffect(() => {
    if (status !== 'wrong') return
    // Skrol ke hujung dokumen (bukan scrollIntoView — animasi pop-in bermula pada skala 0.6
    // jadi butang nampak seolah-olah sudah dalam paparan).
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: scrollBehavior() })
    continueRef.current?.focus({ preventScroll: true })
  }, [status])

  useQuizA11y(qi, status === 'correct' ? (hint ? PRAISE_SECOND_TRY : 'Betul! Pandai!') : status === 'wrong' ? `Belum tepat. ${solutionText(q)}` : hint && `Hampir! ${hint.text}`)
  useBackGuard(requestQuit)

  if (!q || !data) return null

  function goNext() {
    if (qi + 1 >= QUESTION_COUNT) {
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
    const item = fromReading(q, level)
    if (!hint) {
      onWrong(item)
      if (canTryAgain(item)) {
        offer(item, choice)
        // Susun semula dari mula.
        if (q.kind === 'susun') setSlots(Array(q.word.syllables.length).fill(null))
        return
      }
    }
    setSelected(choice ?? null)
    setStatus('wrong')
  }

  // ---- Aktiviti pilihan jawapan (pilih / hilang / dengar / kefahaman) ----
  function answerChoice(choice: string, answer: string) {
    if (status !== 'answering') return
    stopSpeaking()
    if (choice === answer) {
      setSelected(choice)
      markCorrect()
    } else markWrong(choice)
  }

  // ---- Aktiviti susun suku kata ----
  function placeCard(trayIdx: number) {
    if (status !== 'answering') return
    if (slots.includes(trayIdx)) return
    playTap()
    const emptyAt = slots.indexOf(null)
    if (emptyAt === -1) return
    const next = [...slots]
    next[emptyAt] = trayIdx
    setSlots(next)
  }

  function removeSlot(slotIdx: number) {
    if (status !== 'answering') return
    if (slots[slotIdx] === null) return
    playTap()
    const next = [...slots]
    next[slotIdx] = null
    setSlots(next)
  }

  function checkSusun() {
    if (q.kind !== 'susun') return
    stopSpeaking()
    const arranged = slots.map((ti) => (ti === null ? '' : q.shuffled[ti]))
    if (arranged.join('|') === q.word.syllables.join('|')) markCorrect()
    else markWrong()
  }

  const progressPct = ((qi + (status !== 'answering' ? 1 : 0)) / QUESTION_COUNT) * 100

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
            <div className="duo-fill" style={{ width: `${progressPct}%`, background: 'var(--color-duo-purple-bright)' }} />
          </div>
        </div>
        <StarCounter count={correctRef.current} />
        <div className="duo-chip text-lg text-[color:var(--color-duo-purple-dark)]">
          {qi + 1}/{QUESTION_COUNT}
        </div>
      </div>

      <h1 className="text-center text-lg font-extrabold text-slate-600">
        📖 {data.title}
      </h1>

      {/* Kad soalan */}
      <div key={qi} className="quiz-card duo-card animate-pop-in flex flex-1 flex-col items-center justify-center gap-5 p-6">
        {q.kind === 'susun' && <SusunCard q={q} slots={slots} onPlace={placeCard} onRemove={removeSlot} locked={status !== 'answering'} />}
        {q.kind === 'pilih' && <PilihCard q={q} selected={selected} tried={tried} status={status} onPick={(c) => answerChoice(c, q.word.word)} />}
        {q.kind === 'hilang' && <HilangCard q={q} selected={selected} tried={tried} status={status} onPick={(c) => answerChoice(c, q.word.syllables[q.missingIndex])} />}
        {q.kind === 'dengar' && <DengarCard q={q} selected={selected} tried={tried} status={status} onPick={(c) => answerChoice(c, q.syllable)} />}
        {q.kind === 'kefahaman' && (
          <KefahamanCard q={q} selected={selected} tried={tried} status={status} onPick={(c) => answerChoice(c, q.passage.questions[q.qIndex].answer)} />
        )}
      </div>

      {/* Butang Semak untuk aktiviti susun */}
      {q.kind === 'susun' && status === 'answering' && (
        <button onClick={checkSusun} disabled={slots.includes(null)} className="duo-btn duo-green py-4 text-xl">
          Semak ✅
        </button>
      )}

      {/* Maklum balas */}
      {status === 'correct' && (
        <div className="quiz-praise animate-pop-in rounded-3xl bg-[#d7ffb8] p-4 text-center text-2xl font-extrabold text-[color:var(--color-duo-green-dark)]">
          {hint ? `💪 ${PRAISE_SECOND_TRY}` : '🎉 Betul! Pandai!'} 🌟
        </div>
      )}
      {status === 'answering' && hint && <HintPanel hint={hint} />}
      {status === 'wrong' && <SolutionPanel item={fromReading(q, level)} buttonRef={continueRef} onContinue={goNext} />}
    </div>
  )
}

function solutionText(q: ReadingQuestion): string {
  switch (q.kind) {
    case 'susun':
    case 'pilih':
      return `Perkataan yang betul ialah "${q.word.word}".`
    case 'hilang':
      return `Suku kata yang betul ialah "${q.word.syllables[q.missingIndex]}" — perkataan penuh "${q.word.word}".`
    case 'dengar':
      return `Bunyi tadi ialah "${q.syllable}".`
    case 'kefahaman':
      return `Jawapan yang betul ialah "${q.passage.questions[q.qIndex].answer}".`
  }
}

// ---------------------------------------------------------------------------
// Grid pilihan jawapan yang dikongsi
// ---------------------------------------------------------------------------
function ChoiceGrid({
  choices,
  answer,
  selected,
  tried,
  status,
  onPick,
  big = false,
}: {
  choices: string[]
  answer: string
  selected: string | null
  /** Pilihan salah pada cubaan pertama. */
  tried: string | null
  status: Status
  onPick: (c: string) => void
  big?: boolean
}) {
  return (
    <div className="quiz-answers grid w-full max-w-md grid-cols-2 gap-3">
      {choices.map((choice) => {
        const isAnswer = choice === answer
        const isPicked = choice === selected
        let cls = 'duo-btn duo-purple'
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
            className={`px-4 py-5 font-extrabold ${big ? 'text-3xl sm:text-4xl' : 'text-xl sm:text-2xl'} ${cls}`}
          >
            {choice}
          </button>
        )
      })}
    </div>
  )
}

// ---------------------------------------------------------------------------
function SusunCard({
  q,
  slots,
  onPlace,
  onRemove,
  locked,
}: {
  q: Extract<ReadingQuestion, { kind: 'susun' }>
  slots: (number | null)[]
  onPlace: (i: number) => void
  onRemove: (i: number) => void
  locked: boolean
}) {
  return (
    <>
      <h2 data-question className="text-center text-xl font-extrabold text-slate-800">Susun suku kata menjadi perkataan yang betul:</h2>
      <div className="flex items-center gap-3">
        <div className="text-7xl">{q.word.image}</div>
        <SpeakerButton text={q.word.word} />
      </div>

      {/* Slot jawapan */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {slots.map((trayIdx, i) => (
          <button
            key={i}
            onClick={() => onRemove(i)}
            aria-label={trayIdx === null ? `Petak ${i + 1}, kosong` : `Petak ${i + 1}, ${q.shuffled[trayIdx]}. Ketik untuk keluarkan`}
            disabled={locked}
            className={`flex h-16 w-20 items-center justify-center rounded-2xl border-4 border-dashed text-3xl font-extrabold shadow-inner transition active:scale-95 ${
              trayIdx === null ? 'border-slate-300 bg-slate-50' : 'border-fuchsia-300 bg-fuchsia-50'
            } ${trayIdx === null ? 'text-slate-300' : syllableColor(i)}`}
          >
            {trayIdx === null ? '_' : q.shuffled[trayIdx]}
          </button>
        ))}
      </div>

      {/* Kad suku kata (dulang) */}
      <div className="quiz-answers flex flex-wrap items-center justify-center gap-3">
        {q.shuffled.map((syl, idx) => {
          const used = slots.includes(idx)
          return (
            <button
              key={idx}
              onClick={() => onPlace(idx)}
              disabled={used || locked}
              className={`px-5 py-4 text-3xl font-extrabold ${
                used ? 'rounded-2xl bg-slate-100 text-slate-300' : 'duo-btn duo-blue'
              }`}
            >
              {syl}
            </button>
          )
        })}
      </div>
    </>
  )
}

function PilihCard({
  q,
  selected,
  tried,
  status,
  onPick,
}: {
  q: Extract<ReadingQuestion, { kind: 'pilih' }>
  selected: string | null
  /** Pilihan salah pada cubaan pertama. */
  tried: string | null
  status: Status
  onPick: (c: string) => void
}) {
  return (
    <>
      <h2 data-question className="text-center text-xl font-extrabold text-slate-800">Pilih perkataan yang betul:</h2>
      <div className="text-8xl">{q.word.image}</div>
      <ChoiceGrid choices={q.choices} answer={q.word.word} selected={selected} tried={tried} status={status} onPick={onPick} />
    </>
  )
}

function HilangCard({
  q,
  selected,
  tried,
  status,
  onPick,
}: {
  q: Extract<ReadingQuestion, { kind: 'hilang' }>
  selected: string | null
  /** Pilihan salah pada cubaan pertama. */
  tried: string | null
  status: Status
  onPick: (c: string) => void
}) {
  return (
    <>
      <h2 data-question className="text-center text-xl font-extrabold text-slate-800">Cari suku kata yang hilang:</h2>
      <div className="text-7xl">{q.word.image}</div>
      <div className="flex items-center gap-1 text-5xl sm:text-6xl">
        {q.word.syllables.map((syl, i) =>
          i === q.missingIndex ? (
            <span key={i} className="mx-1 flex h-14 w-16 items-center justify-center rounded-2xl bg-yellow-200 text-3xl text-yellow-600 shadow-inner" role="img" aria-label="suku kata yang hilang">
              ❓
            </span>
          ) : (
            <span key={i} className={`font-extrabold ${syllableColor(i)}`}>
              {syl}
            </span>
          ),
        )}
      </div>
      <ChoiceGrid choices={q.choices} answer={q.word.syllables[q.missingIndex]} selected={selected} tried={tried} status={status} onPick={onPick} big />
    </>
  )
}

function DengarCard({
  q,
  selected,
  tried,
  status,
  onPick,
}: {
  q: Extract<ReadingQuestion, { kind: 'dengar' }>
  selected: string | null
  /** Pilihan salah pada cubaan pertama. */
  tried: string | null
  status: Status
  onPick: (c: string) => void
}) {
  return (
    <>
      <h2 data-question className="text-center text-xl font-extrabold text-slate-800">Dengar, kemudian pilih suku kata yang betul 👂</h2>
      <button
        onClick={() => speak(q.syllable)}
        className="duo-btn duo-red h-24 w-24 !rounded-full text-5xl"
        aria-label="Dengar semula"
      >
        🔊
      </button>
      <ChoiceGrid choices={q.choices} answer={q.syllable} selected={selected} tried={tried} status={status} onPick={onPick} big />
    </>
  )
}

function KefahamanCard({
  q,
  selected,
  tried,
  status,
  onPick,
}: {
  q: Extract<ReadingQuestion, { kind: 'kefahaman' }>
  selected: string | null
  /** Pilihan salah pada cubaan pertama. */
  tried: string | null
  status: Status
  onPick: (c: string) => void
}) {
  const question = q.passage.questions[q.qIndex]
  const full = `${q.passage.sentences.join(' ')} ${question.q}`
  return (
    <>
      <div className="flex items-center gap-3">
        <div className="text-6xl">{q.passage.image}</div>
        <SpeakerButton text={full} />
      </div>
      <div className="space-y-1 rounded-2xl bg-violet-50 p-4 text-center">
        {q.passage.sentences.map((s, i) => (
          <p key={i} className="text-lg font-bold text-slate-700 sm:text-xl">
            {s}
          </p>
        ))}
      </div>
      <h2 data-question className="text-center text-xl font-extrabold text-slate-800">{question.q}</h2>
      <ChoiceGrid choices={question.choices} answer={question.answer} selected={selected} tried={tried} status={status} onPick={onPick} />
    </>
  )
}
