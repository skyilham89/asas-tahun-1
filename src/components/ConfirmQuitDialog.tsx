import { useRef } from 'react'
import { useDialog } from '../lib/a11y'
import { playTap } from '../lib/audio'

/** Dialog pengesahan sebelum keluar kuiz — elak kemajuan hilang kerana tersentuh butang Kembali. */
export function ConfirmQuitDialog({ onStay, onQuit }: { onStay: () => void; onQuit: () => void }) {
  const boxRef = useRef<HTMLDivElement>(null)
  useDialog(boxRef, onStay)

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-6" onClick={onStay}>
      <div
        ref={boxRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="quit-title"
        onClick={(e) => e.stopPropagation()}
        className="duo-card animate-pop-in flex w-full max-w-sm flex-col items-center gap-4 p-6 text-center"
      >
        <span aria-hidden className="text-5xl">🤔</span>
        <h2 id="quit-title" className="text-xl font-extrabold text-[color:var(--color-duo-ink)]">
          Berhenti main?
        </h2>
        <p className="font-semibold text-[color:var(--color-duo-wolf)]">Bintang untuk pusingan ini tidak akan disimpan.</p>
        <div className="mt-2 flex w-full flex-col gap-4">
          <button
            onClick={() => {
              playTap()
              onStay()
            }}
            className="duo-btn duo-btn-lg duo-green py-4 text-xl"
          >
            Teruskan Main 🎮
          </button>
          <button
            onClick={() => {
              playTap()
              onQuit()
            }}
            className="duo-btn duo-white py-3 text-lg"
          >
            Ya, berhenti
          </button>
        </div>
      </div>
    </div>
  )
}
