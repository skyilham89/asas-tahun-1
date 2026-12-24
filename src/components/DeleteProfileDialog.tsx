import { useRef, useState, type FormEvent } from 'react'
import { useDialog } from '../lib/a11y'
import { playTap } from '../lib/audio'

/** Sifir 6–9: mudah untuk orang dewasa, belum dipelajari murid Tahun 1. */
function newSum() {
  const n = () => 6 + Math.floor(Math.random() * 4)
  return { a: n(), b: n() }
}

/** Pengesahan padam pemain — dengan soalan untuk ibu bapa supaya murid tidak terpadam sendiri. */
export function DeleteProfileDialog({ name, onCancel, onDelete }: { name: string; onCancel: () => void; onDelete: () => void }) {
  const [sum, setSum] = useState(newSum)
  const [answer, setAnswer] = useState('')
  const [wrong, setWrong] = useState(false)
  const boxRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useDialog(boxRef, onCancel)

  function submit(e: FormEvent) {
    e.preventDefault()
    playTap()
    if (Number(answer) === sum.a * sum.b) {
      onDelete()
      return
    }
    setWrong(true)
    setAnswer('')
    setSum(newSum())
    inputRef.current?.focus()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-6">
      <div ref={boxRef} role="dialog" aria-modal="true" aria-labelledby="delete-title" className="m-auto w-full max-w-sm">
        <form
          onSubmit={submit}
          className="animate-pop-in flex w-full flex-col items-center gap-4 rounded-3xl bg-white p-6 text-center shadow-2xl"
        >
          <h2 id="delete-title" className="text-xl font-extrabold text-slate-800">
            🗑️ Padam pemain "{name}"?
          </h2>
          <p className="font-semibold text-slate-600">Semua bintang & lencana pemain ini akan hilang. Tindakan ini tidak boleh dibatalkan.</p>
          <label htmlFor="parent-check" className="font-bold text-slate-700">
            Untuk ibu bapa: berapakah {sum.a} × {sum.b}?
          </label>
          <input
            ref={inputRef}
            id="parent-check"
            value={answer}
            onChange={(e) => setAnswer(e.target.value.replace(/\D/g, ''))}
            inputMode="numeric"
            autoComplete="off"
            maxLength={3}
            aria-invalid={wrong}
            aria-describedby={wrong ? 'parent-error' : undefined}
            className="w-28 rounded-2xl border-2 border-slate-400 px-4 py-2 text-center text-2xl font-bold text-slate-700"
          />
          {wrong && (
            <p id="parent-error" role="alert" className="font-bold text-[color:var(--color-duo-red-dark)]">
              Belum betul. Cuba soalan baharu ini.
            </p>
          )}
          <div className="mt-2 flex w-full gap-3">
            <button
              type="button"
              onClick={() => {
                playTap()
                onCancel()
              }}
              className="duo-btn duo-white flex-1 py-3 text-lg"
            >
              Batal
            </button>
            <button type="submit" className="duo-btn duo-red flex-1 py-3 text-lg">
              Padam
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
