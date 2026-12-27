import { useEffect } from 'react'
import type { Lesson } from '../lib/lessonSets'
import { autoPlay, playFinish, playTap, speak } from '../lib/audio'
import { Confetti } from './Confetti'

export const SET_DONE = 'Bagus! Set ini sudah siap.'
export const LESSON_DONE = 'Syabas! Semua sudah siap. Jom main kuiz!'

/** Pilih set terus; tersembunyi jika pelajaran hanya satu set. */
export function SetPicker({ lesson }: { lesson: Lesson }) {
  if (lesson.sets.length < 2) return null
  return (
    <div role="group" aria-label="Pilih set" className="lesson-sets flex items-center justify-center gap-2">
      <span className="mr-1 text-lg font-extrabold text-slate-600">Set</span>
      {lesson.sets.map((_, n) => (
        <button
          key={n}
          onClick={() => {
            playTap()
            lesson.openSet(n)
          }}
          aria-label={`Set ${n + 1}`}
          aria-current={n === lesson.setNo}
          className={`duo-btn h-11 min-w-11 px-2 text-lg ${n === lesson.setNo ? 'duo-blue' : 'duo-white'}`}
        >
          {n + 1}
        </button>
      ))}
    </div>
  )
}

export function LessonNav({
  lesson,
  wholeSet = false,
  counter = !wholeSet,
}: {
  lesson: Lesson
  /** Satu set dipaparkan sekali gus (carta suku kata), bukan satu kad setiap kali. */
  wholeSet?: boolean
  counter?: boolean
}) {
  const { index, set, setNo } = lesson
  const last = wholeSet || index + 1 >= set.end
  return (
    <div className="flex items-center justify-between gap-4">
      <button
        onClick={() => {
          playTap()
          if (wholeSet) lesson.openSet(setNo - 1)
          else lesson.prev()
        }}
        disabled={wholeSet ? setNo === 0 : index === 0}
        className="duo-btn duo-white whitespace-nowrap px-4 py-3 text-base sm:px-6 sm:text-lg"
      >
        ⬅️ Sebelum
      </button>
      {counter && (
        <span className="whitespace-nowrap font-extrabold text-slate-600">
          {index - set.start + 1} / {set.end - set.start}
        </span>
      )}
      <button
        onClick={() => {
          playTap()
          if (wholeSet) lesson.finish()
          else lesson.next()
        }}
        className={`duo-btn whitespace-nowrap px-4 py-3 text-base sm:px-6 sm:text-lg ${last ? 'duo-green' : 'duo-white'}`}
      >
        {last ? 'Siap ✅' : 'Seterusnya ➡️'}
      </button>
    </div>
  )
}

/** Penghujung satu set: puji, kemudian set seterusnya atau kuiz. */
export function LessonDone({ lesson, onQuiz, quizLabel = '🎮 Jom kuiz!' }: { lesson: Lesson; onQuiz: () => void; quizLabel?: string }) {
  const { setNo, sets, isLastSet } = lesson

  useEffect(() => {
    playFinish()
    const t = setTimeout(() => autoPlay(() => speak(isLastSet ? LESSON_DONE : SET_DONE)), 800)
    return () => clearTimeout(t)
  }, [])

  const quiz = (
    <button
      onClick={() => {
        playTap()
        onQuiz()
      }}
      className={`duo-btn w-full px-6 py-4 text-xl ${isLastSet ? 'duo-btn-lg duo-green' : 'duo-white'}`}
    >
      {quizLabel}
    </button>
  )

  return (
    <div className="lesson-done duo-card animate-pop-in flex flex-1 flex-col items-center justify-center gap-5 p-6 text-center">
      <Confetti pieces={20} />
      <div className="text-8xl">{isLastSet ? '🏆' : '🎉'}</div>
      <div>
        <h2 data-question className="text-3xl font-extrabold text-slate-800">
          {isLastSet ? 'Syabas! Semua siap!' : 'Bagus!'}
        </h2>
        {sets.length > 1 && !isLastSet && (
          <p className="mt-1 text-xl font-bold text-slate-600">
            Set {setNo + 1} daripada {sets.length} sudah siap
          </p>
        )}
      </div>
      <div className="flex w-full max-w-sm flex-col gap-3">
        {isLastSet ? (
          quiz
        ) : (
          <button
            onClick={() => {
              playTap()
              lesson.openSet(setNo + 1)
            }}
            className="duo-btn duo-btn-lg duo-green w-full px-6 py-4 text-xl"
          >
            Set {setNo + 2} ➡️
          </button>
        )}
        {!isLastSet && quiz}
        <button
          onClick={() => {
            playTap()
            lesson.openSet(setNo)
          }}
          className="duo-btn duo-white w-full px-6 py-4 text-xl"
        >
          🔁 Ulang set ini
        </button>
      </div>
    </div>
  )
}
