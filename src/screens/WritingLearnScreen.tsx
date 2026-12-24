import { useEffect, useRef, useState } from 'react'
import { getWritingUnit, WRITING_HINT, WRITING_PRAISE } from '../data/writing'
import { autoPlay, playCorrect, playTap, speak, stopSpeaking } from '../lib/audio'
import { useCardAnnouncement } from '../lib/a11y'
import { SoundButton } from '../components/SoundButton'
import { scrollBehavior } from '../lib/motion'
import { TraceBoard } from '../components/TraceBoard'
import { BackButton } from './ProfileScreen'

/** Latihan surih dengan panduan penuh; murid bebas memilih huruf. */
export function WritingLearnScreen({ level, card = 0, onCard, onBack }: { level: number; card?: number; onCard: (card: number) => void; onBack: () => void }) {
  const unit = getWritingUnit(level)
  const [index, setIndex] = useState(card)

  // Ingat kad semasa untuk "Sambung belajar".
  useEffect(() => onCard(index), [index])
  const [attempt, setAttempt] = useState(0)
  const [demo, setDemo] = useState(0)
  const [finished, setFinished] = useState(false)
  const [doneIds, setDoneIds] = useState<string[]>([])
  const pickerRef = useRef<HTMLDivElement>(null)
  const praiseTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const item = unit?.items[index]

  useEffect(() => {
    if (!item) return
    const t = setTimeout(() => autoPlay(() => speak(item.speak)), 350)
    const row = pickerRef.current
    const btn = row?.children[index] as HTMLElement | undefined
    if (row && btn) row.scrollTo({ left: btn.offsetLeft - row.clientWidth / 2 + btn.clientWidth / 2, behavior: scrollBehavior() })
    return () => {
      clearTimeout(t)
      if (praiseTimer.current) clearTimeout(praiseTimer.current)
      stopSpeaking()
    }
  }, [item, index])

  useCardAnnouncement(index, item?.title ?? '')

  if (!unit || !item) return null

  function restart() {
    if (praiseTimer.current) clearTimeout(praiseTimer.current)
    setFinished(false)
    setDemo(0)
    setAttempt((a) => a + 1)
  }

  function go(i: number) {
    playTap()
    restart()
    setIndex(i)
  }

  function complete() {
    playCorrect()
    setFinished(true)
    setDoneIds((ids) => (ids.includes(item!.id) ? ids : [...ids, item!.id]))
    praiseTimer.current = setTimeout(() => autoPlay(() => speak(WRITING_PRAISE)), 600)
  }

  const isLast = index >= unit.items.length - 1

  return (
    <div className="page page-learn flex min-h-full flex-col gap-4 bg-[color:var(--color-duo-snow)] p-5">
      <div className="flex items-center gap-3">
        <BackButton onClick={onBack} />
        <SoundButton />
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-extrabold text-slate-700 sm:text-2xl">✏️ {unit.subtitle}</h1>
          <p className="font-bold text-slate-600">
            Siap {doneIds.length}/{unit.items.length}
          </p>
        </div>
      </div>

      <div ref={pickerRef} className="relative -mx-2 -mt-2 flex shrink-0 gap-2 overflow-x-auto p-2">
        {unit.items.map((it, i) => {
          const isDone = doneIds.includes(it.id)
          return (
            <button
              key={it.id}
              onClick={() => go(i)}
              aria-label={it.title + (isDone ? ', siap' : '')}
              aria-current={i === index}
              className={`duo-btn h-12 min-w-12 shrink-0 px-3 text-xl ${i === index ? 'duo-blue' : isDone ? 'duo-green' : 'duo-white'}`}
            >
              <span lang={unit.jawi ? 'ms-Arab' : undefined} className={unit.jawi ? 'jawi !leading-none' : ''}>{it.label}</span>
            </button>
          )
        })}
      </div>

      <div className="trace-card duo-card flex flex-1 flex-col items-center justify-center gap-3 p-4">
        <div className="flex items-center gap-2 text-center">
          {unit.jawi && <span lang="ms-Arab" className="jawi text-4xl font-bold !leading-tight text-slate-800">{item.label}</span>}
          <div>
            <h2 className="text-2xl font-extrabold text-slate-800">{item.title}</h2>
            {item.example && <p className="text-lg font-bold text-slate-600">{item.example}</p>}
          </div>
          {item.emoji && <span className="text-4xl">{item.emoji}</span>}
        </div>

        <div className="quiz-answers flex w-full justify-center">
          <TraceBoard
            key={`${item.id}-${attempt}`}
            glyph={item.glyph}
            ruled={unit.ruled}
            guided
            demo={demo}
            label={item.title}
            onComplete={complete}
            onMistake={() => autoPlay(() => speak(WRITING_HINT))}
          />
        </div>

        <p role="status" className={`text-center text-lg font-extrabold ${finished ? 'text-[color:var(--color-duo-green-dark)]' : 'text-slate-600'}`}>
          {finished ? '🎉 Bagus! Cantik tulisan kamu!' : 'Mula di titik hijau, ikut anak panah'}
        </p>

        <div className="grid w-full max-w-md grid-cols-3 gap-2">
          <button onClick={() => speak(item.speak)} className="duo-btn duo-white px-2 py-3">
            🔊 Dengar
          </button>
          <button
            onClick={() => {
              playTap()
              if (finished) restart()
              setDemo((d) => d + 1)
            }}
            className="duo-btn duo-white px-2 py-3"
          >
            👀 Tunjuk
          </button>
          <button
            onClick={() => {
              playTap()
              restart()
            }}
            className="duo-btn duo-white px-2 py-3"
          >
            🔄 Semula
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4">
        <button onClick={() => go(index - 1)} disabled={index === 0} className="duo-btn duo-white px-5 py-3 text-lg">
          ⬅️ Sebelum
        </button>
        <button
          onClick={() => go(index + 1)}
          disabled={isLast}
          className={`duo-btn px-5 py-3 text-lg ${finished ? 'duo-green' : 'duo-white'}`}
        >
          Seterusnya ➡️
        </button>
      </div>
    </div>
  )
}
