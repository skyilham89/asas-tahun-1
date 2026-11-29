import { useEffect, useRef } from 'react'
import { playTap } from '../lib/audio'

/** Dialog pengesahan sebelum keluar kuiz — elak kemajuan hilang kerana tersentuh butang Kembali. */
export function ConfirmQuitDialog({ onStay, onQuit }: { onStay: () => void; onQuit: () => void }) {
  const stayRef = useRef<HTMLButtonElement>(null)
  const onStayRef = useRef(onStay)
  onStayRef.current = onStay

  useEffect(() => {
    stayRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onStayRef.current()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-6" onClick={onStay}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="quit-title"
        onClick={(e) => e.stopPropagation()}
        className="animate-pop-in flex w-full max-w-sm flex-col items-center gap-4 rounded-3xl bg-white p-6 text-center shadow-2xl"
      >
        <span className="text-5xl">🤔</span>
        <h3 id="quit-title" className="text-xl font-extrabold text-slate-800">
          Berhenti main?
        </h3>
        <p className="font-semibold text-slate-500">Bintang untuk pusingan ini tidak akan disimpan.</p>
        <div className="mt-2 flex w-full flex-col gap-3">
          <button
            ref={stayRef}
            onClick={() => {
              playTap()
              onStay()
            }}
            className="rounded-full bg-gradient-to-b from-emerald-400 to-green-500 py-4 text-xl font-extrabold text-white shadow-md transition active:scale-95"
          >
            Teruskan Main 🎮
          </button>
          <button
            onClick={() => {
              playTap()
              onQuit()
            }}
            className="rounded-full bg-slate-200 py-3 text-lg font-bold text-slate-600 transition active:scale-95"
          >
            Ya, berhenti
          </button>
        </div>
      </div>
    </div>
  )
}
