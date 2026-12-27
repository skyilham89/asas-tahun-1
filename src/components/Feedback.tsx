import { useEffect, type ReactNode, type RefObject } from 'react'
import type { ReviewItem } from '../lib/review'
import { playSolution, sayHint, type Hint } from '../lib/coach'
import { autoPlay, playTap, stopSpeaking } from '../lib/audio'
import { scrollBehavior } from '../lib/motion'
import { SpeakerButton } from './SpeakerButton'

/** Gaya pilihan yang sudah dicuba dan salah, semasa cubaan kedua. */
export const TRIED_CLS = 'rounded-2xl bg-[#ffe3e3] text-slate-600 animate-shake'

export const PRAISE_SECOND_TRY = 'Betul! Kamu tak putus asa!'

// Skrol ke hujung dokumen (bukan scrollIntoView — animasi pop-in bermula pada skala
// kecil, jadi panel nampak seolah-olah sudah dalam paparan).
function scrollToEnd() {
  window.scrollTo({ top: document.documentElement.scrollHeight, behavior: scrollBehavior() })
}

/** Jawapan pertama salah: petua, dan murid terus boleh memilih lagi. */
export function HintPanel({ hint }: { hint: Hint }) {
  useEffect(scrollToEnd, [])
  return (
    <div className="hint-panel animate-pop-in flex items-center gap-3 rounded-3xl bg-[#fff0d6] p-4">
      <div className="min-w-0 flex-1">
        <div className="text-xl font-extrabold text-slate-800">Hampir! Cuba sekali lagi 💪</div>
        <p lang={hint.lang} className="text-lg font-bold text-slate-700">
          💡 {hint.text}
        </p>
      </div>
      <SpeakerButton text={hint.text} label="Dengar petua" onSpeak={() => sayHint(hint)} />
    </div>
  )
}

/** Masih salah: tunjuk dan baca jawapan, kemudian teruskan. */
export function SolutionPanel({
  item,
  children,
  buttonRef,
  onContinue,
}: {
  item: ReviewItem
  children?: ReactNode
  buttonRef: RefObject<HTMLButtonElement>
  onContinue: () => void
}) {
  useEffect(() => {
    const t = setTimeout(() => autoPlay(() => playSolution(item)), 700)
    return () => clearTimeout(t)
  }, [])
  return (
    <div className="animate-pop-in flex flex-col gap-3 rounded-3xl bg-[#ffe3e3] p-5">
      <div className="text-center text-xl font-extrabold text-[color:var(--color-duo-red-dark)]">Tak apa! Jom lihat jawapannya</div>
      <div className="flex items-center gap-3 rounded-2xl bg-white p-3">
        <span className="text-2xl">💡</span>
        <p lang={item.lang} className="min-w-0 flex-1 text-lg font-semibold text-slate-700">
          {children ?? item.solution}
        </p>
        <SpeakerButton text={item.solution} label="Dengar penjelasan" onSpeak={() => playSolution(item)} />
      </div>
      <button
        ref={buttonRef}
        onClick={() => {
          stopSpeaking()
          playTap()
          onContinue()
        }}
        className="duo-btn duo-red py-4 text-xl"
      >
        Teruskan ➡️
      </button>
    </div>
  )
}
