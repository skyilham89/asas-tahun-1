import { useSyncExternalStore } from 'react'
import { isMuted, onMutedChanged, setMuted } from '../lib/audio'

/**
 * Senyapkan bacaan automatik & kesan bunyi. Butang 🔊 yang ditekan sendiri masih
 * berbunyi, supaya soalan mendengar tetap boleh dijawab.
 */
export function SoundButton() {
  const muted = useSyncExternalStore(onMutedChanged, isMuted)
  return (
    <button
      onClick={() => setMuted(!muted)}
      aria-label={muted ? 'Hidupkan bunyi automatik' : 'Senyapkan bunyi automatik'}
      title={muted ? 'Hidupkan bunyi automatik' : 'Senyapkan bunyi automatik'}
      className={`duo-btn duo-white h-11 w-11 shrink-0 !rounded-full ${muted ? '!text-[color:var(--color-duo-red)]' : '!text-slate-600'}`}
    >
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor" />
        {muted ? <path d="M16 9.5l5 5M21 9.5l-5 5" /> : <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.3 6.5a8 8 0 0 1 0 11" />}
      </svg>
    </button>
  )
}
