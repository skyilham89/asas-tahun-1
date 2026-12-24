import { useEffect, useRef, type RefObject } from 'react'

// Bantuan untuk pembaca skrin & papan kekunci: pengumuman, fokus dan bahasa.

/** Umumkan teks melalui kawasan `#pengumuman` (lihat App) tanpa mengalihkan fokus. */
export function announce(text: string, lang?: string) {
  const region = document.getElementById('pengumuman')
  if (!region) return
  // Kosongkan dahulu supaya teks yang sama diumumkan sekali lagi.
  region.textContent = ''
  setTimeout(() => {
    region.lang = lang ?? 'ms'
    region.textContent = text
  }, 60)
}

const dialogOpen = () => !!document.querySelector('[role="dialog"]')

/** Pindahkan fokus ke soalan semasa, atau tajuk skrin jika tiada soalan. */
export function focusHeading() {
  if (dialogOpen()) return
  const heading = document.querySelector<HTMLElement>('main [data-question]') ?? document.querySelector<HTMLElement>('main h1')
  if (!heading) return
  heading.tabIndex = -1
  heading.focus({ preventScroll: true })
}

/**
 * Butang yang baru ditekan boleh menjadi mati atau hilang (cth kad suku kata yang
 * sudah dipakai), lalu fokus terlepas. Pindahkan ke butang terdekat yang masih hidup.
 */
export function useFocusRescue() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const clicked = (e.target as Element | null)?.closest?.('button')
      if (!clicked) return
      const before = [...document.querySelectorAll<HTMLButtonElement>('main button')]
      const at = before.indexOf(clicked)
      setTimeout(() => {
        const now = document.activeElement
        const lost = !now || now === document.body || (now as HTMLButtonElement).disabled
        // Selepas jawapan betul, soalan seterusnya akan mengambil fokus sendiri.
        if (!lost || dialogOpen() || document.querySelector('.quiz-praise')) return
        if (clicked.isConnected && !clicked.disabled) return
        const alive = (b: HTMLButtonElement) => b.isConnected && !b.disabled
        const next = clicked.isConnected && (before.slice(at + 1).find(alive) ?? before.slice(0, at).reverse().find(alive))
        if (next) next.focus({ preventScroll: true })
        else focusHeading()
      }, 30)
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])
}

/** Kuiz: umumkan betul/salah, dan fokus pada soalan apabila soalan bertukar. */
export function useQuizA11y(questionKey: unknown, message: string | null, lang?: string) {
  const last = useRef(questionKey)
  useEffect(() => {
    if (last.current === questionKey) return
    last.current = questionKey
    focusHeading()
  }, [questionKey])
  useEffect(() => {
    if (message) announce(message, lang)
  }, [message])
}

/** Kad belajar: umumkan isi kad baharu; fokus kekal pada butang Seterusnya. */
export function useCardAnnouncement(index: number, text: string, lang?: string) {
  const last = useRef(index)
  useEffect(() => {
    if (last.current === index) return
    last.current = index
    announce(text, lang)
  }, [index])
}

/** Dialog: fokus masuk, kekal di dalam, Escape menutup, dan fokus pulang selepas ditutup. */
export function useDialog(ref: RefObject<HTMLElement>, onClose: () => void) {
  const close = useRef(onClose)
  close.current = onClose
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    const items = () => [...(ref.current?.querySelectorAll<HTMLElement>('input, button') ?? [])]
    items()[0]?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close.current()
      if (e.key !== 'Tab') return
      const all = items()
      const at = all.indexOf(document.activeElement as HTMLElement)
      e.preventDefault()
      all[(at + (e.shiftKey ? -1 : 1) + all.length) % all.length]?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      setTimeout(() => {
        if (opener?.isConnected && opener !== document.body) opener.focus()
        else focusHeading()
      })
    }
  }, [])
}

/** Bahasa sesuatu teks untuk atribut `lang`: tulisan Arab/Jawi dikesan daripada hurufnya. */
export function langOf(text: string, base?: 'en' | 'ms', arabic: 'ar' | 'ms-Arab' = 'ar'): string | undefined {
  if (/[\u0600-\u06ff]/.test(text) && !/[a-z]/i.test(text)) return arabic
  return base === 'en' ? 'en' : undefined
}
