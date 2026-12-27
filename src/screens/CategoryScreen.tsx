import type { DuoColor, Profile } from '../types'
import { useState } from 'react'
import { playTap, speakList, stopSpeaking } from '../lib/audio'
import { MENU, sayTile } from '../lib/menuSpeech'
import { BackButton } from './ProfileScreen'
import { SoundButton } from '../components/SoundButton'
import { SUBJECT_MODULES } from '../data/subjects'
import { REVIEW_COUNT, reviewSummary } from '../lib/review'
import { activityStep, suggestActivity, type Activity } from '../lib/activity'

export type Category = 'matematik' | 'membaca' | 'menulis' | 'sains' | 'jawi' | `subjek:${string}`

interface Tile {
  id: Category
  emoji: string
  title: string
  /** Nama pendek untuk jubin kecil. */
  short?: string
  color: DuoColor
  tagline?: string
}

const CORE: Tile[] = [
  { id: 'matematik', emoji: '🧮', title: 'Matematik', color: 'blue', tagline: 'Nombor, tambah, wang & lagi' },
  { id: 'membaca', emoji: '📖', title: 'Membaca', color: 'purple', tagline: 'Mengeja, suku kata & ayat' },
]

const MORE: Tile[] = [
  { id: 'menulis', emoji: '✏️', title: 'Menulis', color: 'red' },
  { id: 'sains', emoji: '🔬', title: 'Sains', color: 'green' },
  { id: 'jawi', emoji: 'جاوي', title: 'Jawi', color: 'orange' },
  ...SUBJECT_MODULES.map((m) => ({
    id: `subjek:${m.id}` as const,
    emoji: m.emoji,
    title: m.title,
    short: m.title.replace('Pendidikan ', ''),
    color: m.color,
  })),
]

/** Menu bento: jubin besar untuk langkah seterusnya, jubin kecil untuk semua subjek. */
export function CategoryScreen({
  profile,
  onPick,
  onContinue,
  onReview,
  onBack,
}: {
  profile: Profile
  onPick: (c: Category) => void
  onContinue: (a: Activity) => void
  onReview: () => void
  onBack: () => void
}) {
  const review = reviewSummary(profile)
  const { activity, info, isNew } = suggestActivity(profile)

  // "Dengar": sebut setiap jubin sambil menyerlahkannya. Susunan sama seperti di skrin.
  const [reading, setReading] = useState<number | null>(null)
  const spoken = [MENU.prompt, isNew ? MENU.start : MENU.resume, MENU.review, ...[...CORE, ...MORE].map((t) => sayTile(t.title))]
  const lit = (i: number) => (reading === i ? 'tile-reading' : '')

  return (
    <div className="page flex min-h-full flex-col gap-5 bg-[color:var(--color-duo-snow)] p-5">
      <div className="flex items-center gap-3">
        <BackButton onClick={onBack} />
        <SoundButton />
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-extrabold leading-tight text-slate-700 [overflow-wrap:anywhere] sm:text-3xl">
            Hai {profile.avatar} {profile.name}!
          </h1>
        </div>
        <div className="duo-chip shrink-0 text-lg text-[color:var(--color-duo-orange)]">⭐ {profile.stars}</div>
      </div>

      <div className="-my-2 flex items-center justify-between gap-3">
        <p className="text-lg font-bold leading-tight text-slate-600">{MENU.prompt}</p>
        <button
          onClick={() => (reading === null ? speakList(spoken, setReading) : stopSpeaking())}
          className="duo-btn duo-white shrink-0 px-4 py-2 text-base"
        >
          {reading === null ? '🔊 Dengar' : '⏹️ Henti'}
        </button>
      </div>

      <div className="menu-fit">
        <div className="grid grid-cols-6 gap-3 sm:gap-4">
          <button
            onClick={() => {
              playTap()
              onContinue(activity)
            }}
            className={`duo-btn duo-btn-lg duo-${info.color} animate-pop-in col-span-6 !justify-start gap-4 p-5 text-left sm:col-span-4 ${lit(1)}`}
          >
            <span aria-hidden className="text-6xl sm:text-7xl">
              {info.emoji}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-base font-bold">{isNew ? MENU.start : MENU.resume}</span>
              <span className="block text-2xl font-extrabold leading-tight sm:text-3xl">{info.title}</span>
              <span className="mt-1 block text-base font-bold leading-snug">
                {info.subject} · {activityStep(activity, info)}
              </span>
            </span>
            <span aria-hidden className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white">
              <svg viewBox="0 0 24 24" className="ml-1 h-6 w-6" fill={`var(--color-duo-${info.color})`}>
                <path d="M6 4.5v15a1.5 1.5 0 0 0 2.3 1.3l11.5-7.5a1.5 1.5 0 0 0 0-2.6L8.3 3.2A1.5 1.5 0 0 0 6 4.5z" />
              </svg>
            </span>
          </button>

          <button
            onClick={() => {
              playTap()
              onReview()
            }}
            className={`duo-btn duo-btn-lg duo-yellow animate-pop-in col-span-6 !justify-start gap-3 px-5 py-3 text-left sm:col-span-2 ${lit(2)}`}
          >
            <span aria-hidden className="text-4xl">
              {review.doneToday ? '✅' : '🔁'}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-lg font-extrabold leading-tight">Ulang Kaji Harian</span>
              <span className="mt-0.5 block text-sm font-bold leading-snug">
                {review.doneToday
                  ? 'Siap hari ini! Main lagi?'
                  : review.due > 0
                    ? `${REVIEW_COUNT} soalan · ${review.due} untuk dibaiki 💪`
                    : `${REVIEW_COUNT} soalan campuran`}
              </span>
            </span>
            {review.streak > 0 && (
              <span className="shrink-0 rounded-full bg-white px-2.5 py-1 text-lg font-extrabold" role="img" aria-label={`${review.streak} hari berturut-turut`}>
                🔥 {review.streak}
              </span>
            )}
          </button>

          {CORE.map((t, i) => (
            <button
              key={t.id}
              onClick={() => {
                playTap()
                onPick(t.id)
              }}
              className={`duo-btn duo-btn-lg duo-${t.color} animate-pop-in col-span-3 flex-col gap-1 px-3 py-4 text-center ${lit(3 + i)}`}
            >
              <span aria-hidden className="text-5xl sm:text-6xl">
                {t.emoji}
              </span>
              <span className="text-xl font-extrabold leading-tight sm:text-2xl">{t.title}</span>
              <span className="text-sm font-bold leading-snug sm:text-base">{t.tagline}</span>
            </button>
          ))}

          {MORE.map((t, i) => (
            <button
              key={t.id}
              aria-label={t.title}
              onClick={() => {
                playTap()
                onPick(t.id)
              }}
              className={`duo-btn duo-${t.color} animate-pop-in col-span-2 flex-col gap-1 px-1 py-3 text-center ${lit(3 + CORE.length + i)}`}
            >
              <span aria-hidden className={t.id === 'jawi' ? 'jawi text-3xl font-bold !leading-10' : 'text-4xl leading-10'}>
                {t.emoji}
              </span>
              <span lang={t.id === 'subjek:english' ? 'en' : undefined} className="text-base font-extrabold leading-tight sm:text-xl">{t.short ?? t.title}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
