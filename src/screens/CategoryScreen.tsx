import type { Profile } from '../types'
import { playTap } from '../lib/audio'
import { BackButton } from './ProfileScreen'
import { SUBJECT_MODULES } from '../data/subjects'

export type Category = 'matematik' | 'membaca' | 'menulis' | 'sains' | 'jawi' | `subjek:${string}`

export function CategoryScreen({
  profile,
  onPick,
  onBack,
}: {
  profile: Profile
  onPick: (c: Category) => void
  onBack: () => void
}) {
  return (
    <div className="flex min-h-full flex-col gap-6 bg-[color:var(--color-duo-snow)] p-6">
      <div className="flex items-center gap-3">
        <BackButton onClick={onBack} />
        <div className="flex-1">
          <h2 className="text-2xl font-extrabold text-slate-700 sm:text-3xl">
            Hai {profile.avatar} {profile.name}!
          </h2>
          <p className="font-bold text-slate-500">Kamu nak belajar apa hari ini?</p>
        </div>
        <div className="duo-chip text-lg text-[color:var(--color-duo-orange)]">⭐ {profile.stars}</div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <button
          onClick={() => {
            playTap()
            onPick('matematik')
          }}
          className="duo-btn duo-btn-lg duo-blue animate-pop-in flex-col justify-start gap-1 px-3 py-4 text-center"
        >
          <span className="text-5xl sm:text-6xl">🧮</span>
          <span className="text-lg font-extrabold leading-tight sm:text-xl">Matematik</span>
          <span className="text-xs font-bold leading-snug text-white/90 sm:text-sm">Nombor, tambah, wang & lagi</span>
        </button>

        <button
          onClick={() => {
            playTap()
            onPick('membaca')
          }}
          className="duo-btn duo-btn-lg duo-purple animate-pop-in flex-col justify-start gap-1 px-3 py-4 text-center"
        >
          <span className="text-5xl sm:text-6xl">📖</span>
          <span className="text-lg font-extrabold leading-tight sm:text-xl">Membaca</span>
          <span className="text-xs font-bold leading-snug text-white/90 sm:text-sm">Mengeja, suku kata & ayat</span>
        </button>

        <button
          onClick={() => {
            playTap()
            onPick('menulis')
          }}
          className="duo-btn duo-btn-lg duo-red animate-pop-in flex-col justify-start gap-1 px-3 py-4 text-center"
        >
          <span className="text-5xl sm:text-6xl">✏️</span>
          <span className="text-lg font-extrabold leading-tight sm:text-xl">Menulis</span>
          <span className="text-xs font-bold leading-snug text-white/90 sm:text-sm">Surih huruf, nombor & Jawi</span>
        </button>

        <button
          onClick={() => {
            playTap()
            onPick('sains')
          }}
          className="duo-btn duo-btn-lg duo-green animate-pop-in flex-col justify-start gap-1 px-3 py-4 text-center"
        >
          <span className="text-5xl sm:text-6xl">🔬</span>
          <span className="text-lg font-extrabold leading-tight sm:text-xl">Sains</span>
          <span className="text-xs font-bold leading-snug text-white/90 sm:text-sm">Deria, haiwan, tumbuhan & benda hidup</span>
        </button>

        <button
          onClick={() => {
            playTap()
            onPick('jawi')
          }}
          className="duo-btn duo-btn-lg duo-orange animate-pop-in flex-col justify-start gap-1 px-3 py-4 text-center"
        >
          <span className="jawi text-4xl font-bold leading-[3rem] sm:text-5xl">جاوي</span>
          <span className="text-lg font-extrabold leading-tight sm:text-xl">✍️ Jawi</span>
          <span className="text-xs font-bold leading-snug text-white/90 sm:text-sm">Huruf, sambung & baca perkataan</span>
        </button>

        {SUBJECT_MODULES.map((mod) => (
          <button
            key={mod.id}
            onClick={() => {
              playTap()
              onPick(`subjek:${mod.id}`)
            }}
            className={`duo-btn duo-btn-lg duo-${mod.color} animate-pop-in flex-col justify-start gap-1 px-3 py-4 text-center`}
          >
            <span className="text-5xl sm:text-6xl">{mod.emoji}</span>
            <span className="text-lg font-extrabold leading-tight sm:text-xl">{mod.title}</span>
            <span className="text-xs font-bold leading-snug text-white/90 sm:text-sm">{mod.tagline}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
