import type { Profile } from '../types'
import { WRITING_BADGE, WRITING_UNITS } from '../data/writing'
import { playTap } from '../lib/audio'
import { SpeakerButton } from '../components/SpeakerButton'
import { sayable } from '../lib/sayable'
import { BackButton } from './ProfileScreen'

export type WritingMode = 'latihan' | 'cabaran'

export function WritingUnitScreen({
  profile,
  onStart,
  onBack,
}: {
  profile: Profile
  onStart: (level: number, mode: WritingMode) => void
  onBack: () => void
}) {
  const correct = profile.progress['menulis'] ?? 0
  const unlocked = profile.badges.includes(WRITING_BADGE.id)

  return (
    <div className="page flex min-h-full flex-col gap-5 bg-[color:var(--color-duo-snow)] p-6">
      <div className="flex items-center gap-3">
        <BackButton onClick={onBack} />
        <div className="flex-1">
          <h1 className="text-2xl font-extrabold text-slate-700 sm:text-3xl">
            ✏️ Menulis
          </h1>
          <p className="font-bold text-slate-600">
            {unlocked
              ? `${WRITING_BADGE.emoji} ${WRITING_BADGE.name} — syabas!`
              : `Siap: ${correct}/${WRITING_BADGE.requiredCorrect} → ${WRITING_BADGE.emoji} ${WRITING_BADGE.name}`}
          </p>
        </div>
        <div className="duo-chip text-lg text-[color:var(--color-duo-orange)]">⭐ {profile.stars}</div>
      </div>

      <div className="flex flex-col gap-4">
        {WRITING_UNITS.map((unit) => (
          <div
            key={unit.level}
            className="animate-pop-in flex flex-col gap-3 rounded-[1.25rem] p-5 text-white sm:flex-row sm:items-center"
            style={{
              background: `var(--color-duo-${unit.color})`,
              boxShadow: `0 4px 0 0 var(--color-duo-${unit.color}-dark)`,
            }}
          >
            <div className="flex flex-1 items-center gap-4">
              <span aria-hidden className="text-5xl sm:text-6xl">{unit.emoji}</span>
              <div className="min-w-0 flex-1">
                <h2 className="text-xl font-extrabold sm:text-2xl">{unit.subtitle}</h2>
                <div className="font-bold text-white">
                  {unit.title} · {unit.items.length} latihan
                </div>
              </div>
              <SpeakerButton text={sayable(unit.subtitle)} label={`Dengar: ${unit.subtitle}`} />
            </div>
            <div className="flex gap-3">
              <button
                aria-label={`Latihan: ${unit.title}, ${unit.subtitle}`}
                onClick={() => {
                  playTap()
                  onStart(unit.level, 'latihan')
                }}
                className="duo-btn duo-white flex-1 px-5 py-3 text-lg sm:flex-none"
              >
                ✏️ Latihan
              </button>
              <button
                aria-label={`Cabaran: ${unit.title}, ${unit.subtitle}`}
                onClick={() => {
                  playTap()
                  onStart(unit.level, 'cabaran')
                }}
                className="flex-1 rounded-2xl border-2 border-white/70 bg-black/15 px-5 py-3 text-lg font-extrabold text-white transition active:scale-95 sm:flex-none"
              >
                🎮 Cabaran
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
