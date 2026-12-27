import type { Profile } from '../types'
import { READING_BADGE, READING_LEVELS } from '../data/reading'
import { playTap } from '../lib/audio'
import { SpeakerButton } from '../components/SpeakerButton'
import { sayable } from '../lib/sayable'
import { BackButton } from './ProfileScreen'

export type ReadingMode = 'belajar' | 'kuiz'

export function ReadingLevelScreen({
  profile,
  onStart,
  onBack,
}: {
  profile: Profile
  onStart: (level: number, mode: ReadingMode) => void
  onBack: () => void
}) {
  const correct = profile.progress['membaca'] ?? 0
  const unlocked = profile.badges.includes(READING_BADGE.id)

  return (
    <div className="page flex min-h-full flex-col gap-5 bg-[color:var(--color-duo-snow)] p-6">
      <div className="flex items-center gap-3">
        <BackButton onClick={onBack} />
        <div className="flex-1">
          <h1 className="text-2xl font-extrabold text-slate-700 sm:text-3xl">📖 Membaca</h1>
          <p className="font-bold text-slate-600">
            {unlocked
              ? `${READING_BADGE.emoji} ${READING_BADGE.name} — syabas!`
              : `Betul: ${correct}/${READING_BADGE.requiredCorrect} → ${READING_BADGE.emoji} ${READING_BADGE.name}`}
          </p>
        </div>
        <div className="duo-chip text-lg text-[color:var(--color-duo-orange)]">⭐ {profile.stars}</div>
      </div>

      <div className="flex flex-col gap-4">
        {READING_LEVELS.map((lvl) => (
          <div
            key={lvl.level}
            className="animate-pop-in flex flex-col gap-3 rounded-[1.25rem] p-5 text-white sm:flex-row sm:items-center"
            style={{
              background: `var(--color-duo-${lvl.color})`,
              boxShadow: `0 4px 0 0 var(--color-duo-${lvl.color}-dark)`,
            }}
          >
            <div className="flex flex-1 items-center gap-4">
              <span aria-hidden className="text-5xl sm:text-6xl">{lvl.emoji}</span>
              <div className="min-w-0 flex-1">
                <h2 className="text-xl font-extrabold sm:text-2xl">{lvl.subtitle}</h2>
                <div className="font-bold text-white">{lvl.title}</div>
              </div>
              <SpeakerButton text={sayable(lvl.subtitle)} label={`Dengar: ${lvl.subtitle}`} />
            </div>
            <div className="flex gap-3">
              <button
                aria-label={`Belajar: ${lvl.title}, ${lvl.subtitle}`}
                onClick={() => {
                  playTap()
                  onStart(lvl.level, 'belajar')
                }}
                className="duo-btn duo-white flex-1 px-5 py-3 text-lg sm:flex-none"
              >
                📖 Belajar
              </button>
              <button
                aria-label={`Kuiz: ${lvl.title}, ${lvl.subtitle}`}
                onClick={() => {
                  playTap()
                  onStart(lvl.level, 'kuiz')
                }}
                className="flex-1 rounded-2xl border-2 border-white/70 bg-black/15 px-5 py-3 text-lg font-extrabold text-white transition active:scale-95 sm:flex-none"
              >
                🎮 Kuiz
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
