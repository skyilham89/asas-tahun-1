import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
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
  const formRef = useRef<HTMLFormElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    inputRef.current?.focus()
    return () => opener?.focus?.()
  }, [])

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

  function onKeyDown(e: KeyboardEvent) {
    if (e.key === 'Escape') onCancel()
    if (e.key !== 'Tab') return
    // Kekalkan fokus papan kekunci di dalam dialog.
    const items = [...(formRef.current?.querySelectorAll<HTMLElement>('input, button') ?? [])]
    const edge = e.shiftKey ? items[0] : items[items.length - 1]
    if (document.activeElement === edge) {
      e.preventDefault()
      items[e.shiftKey ? items.length - 1 : 0].focus()
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-6">
      <form
        ref={formRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-title"
        onSubmit={submit}
        onKeyDown={onKeyDown}
        className="animate-pop-in m-auto flex w-full max-w-sm flex-col items-center gap-4 rounded-3xl bg-white p-6 text-center shadow-2xl"
      >
        <h3 id="delete-title" className="text-xl font-extrabold text-slate-800">
          🗑️ Padam pemain "{name}"?
        </h3>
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
  )
}
