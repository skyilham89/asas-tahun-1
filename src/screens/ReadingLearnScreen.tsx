import { useEffect } from 'react'
import { getReadingLevel } from '../data/reading'
import { speak, stopSpeaking } from '../lib/audio'
import { useCardAnnouncement } from '../lib/a11y'
import { SoundButton } from '../components/SoundButton'
import { SyllableWord } from '../components/SyllableWord'
import { LessonDone, LessonNav, SetPicker } from '../components/Lesson'
import { CHART_ROWS, useLesson } from '../lib/lessonSets'
import { BackButton } from './ProfileScreen'

export function ReadingLearnScreen({ level, card = 0, onCard, onQuiz, onBack }: { level: number; card?: number; onCard: (card: number) => void; onQuiz: () => void; onBack: () => void }) {
  const data = getReadingLevel(level)
  const total = data ? (data.syllableChart ?? data.passages ?? data.words).length : 1
  const lesson = useLesson(total, card, onCard, data?.syllableChart && CHART_ROWS)
  const { index } = lesson

  // Hentikan bacaan kad lama apabila bertukar kad atau keluar.
  useEffect(() => stopSpeaking, [index])

  useCardAnnouncement(index, data?.syllableChart ? `Set ${lesson.setNo + 1}` : data?.passages ? data.passages[index % data.passages.length].sentences.join(' ') : (data?.words[index % data.words.length]?.word ?? ''))

  if (!data) return null

  const header = (
    <div className="flex items-center gap-3">
      <BackButton onClick={onBack} />
      <SoundButton />
      <div className="min-w-0 flex-1">
        <h1 className="text-2xl font-extrabold text-slate-700">📖 {data.title} · Belajar</h1>
        <p className="font-bold text-slate-600">{data.subtitle}</p>
      </div>
    </div>
  )

  if (lesson.done) {
    return (
      <div className="page page-learn flex min-h-full flex-col gap-5 bg-[color:var(--color-duo-snow)] p-6">
        {header}
        <SetPicker lesson={lesson} />
        <LessonDone lesson={lesson} onQuiz={onQuiz} />
      </div>
    )
  }

  // --- Peringkat 1: carta suku kata ---
  if (data.syllableChart) {
    return (
      <div className="page page-learn flex min-h-full flex-col gap-5 bg-[color:var(--color-duo-snow)] p-6">
        {header}
        <SetPicker lesson={lesson} />
        <p className="text-center text-lg font-bold text-slate-600">Ketik mana-mana petak untuk dengar bunyinya 👂</p>
        <div className="flex flex-col items-center gap-2">
          {data.syllableChart.slice(lesson.set.start, lesson.set.end).map((row, r) => (
            <div key={r} className="flex gap-2">
              {row.map((syl) => (
                <button
                  key={syl}
                  onClick={() => speak(syl)}
                  className="duo-card flex h-14 w-14 items-center justify-center text-xl font-extrabold text-[color:var(--color-duo-red-dark)] transition active:translate-y-1 sm:h-16 sm:w-16 sm:text-2xl"
                >
                  {syl}
                </button>
              ))}
            </div>
          ))}
        </div>
        <div className="mt-auto">
          <LessonNav lesson={lesson} wholeSet />
        </div>
      </div>
    )
  }

  // --- Peringkat 5: baca petikan ---
  if (data.passages) {
    const passage = data.passages[index % data.passages.length]
    const full = passage.sentences.join(' ')
    return (
      <div className="page page-learn flex min-h-full flex-col gap-5 bg-[color:var(--color-duo-snow)] p-6">
        {header}
        <SetPicker lesson={lesson} />
        <div className="learn-card duo-card flex flex-1 flex-col items-center justify-center gap-5 p-6">
          <div className="text-7xl">{passage.image}</div>
          <div className="space-y-2 text-center">
            {passage.sentences.map((s, i) => (
              <p key={i} className="text-2xl font-extrabold text-slate-800 sm:text-3xl">
                {s}
              </p>
            ))}
          </div>
          <button onClick={() => speak(full)} className="duo-btn duo-purple px-6 py-3 text-xl">
            🔊 Dengar
          </button>
        </div>
        <LessonNav lesson={lesson} />
      </div>
    )
  }

  // --- Peringkat 2–4: perkataan bergambar ---
  const word = data.words[index % data.words.length]
  return (
    <div className="page page-learn flex min-h-full flex-col gap-5 bg-[color:var(--color-duo-snow)] p-6">
      {header}
      <SetPicker lesson={lesson} />
      <div className="learn-card duo-card flex flex-1 flex-col items-center justify-center gap-6 p-6">
        <div className="text-8xl">{word.image}</div>
        <SyllableWord syllables={word.syllables} className="gap-1 text-5xl sm:text-6xl" />
        <p className="text-sm font-semibold text-slate-500">Ketik setiap suku kata untuk dengar</p>
        <button onClick={() => speak(word.word)} className="duo-btn duo-red px-6 py-3 text-xl">
          🔊 Baca "{word.word}"
        </button>
      </div>
      <LessonNav lesson={lesson} />
    </div>
  )
}
