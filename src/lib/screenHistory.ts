// Sambungkan skrin app dengan sejarah pelayar, supaya butang Kembali telefon
// (dan leret-kembali iPhone) naik satu skrin dan bukannya keluar daripada app.
//
// Bilangan catatan sejarah sentiasa sama dengan kedalaman skrin:
//   home 0 → profiles 1 → category 2 → senarai unit 3 → belajar/kuiz/keputusan 4
import { useEffect, useRef } from 'react'
import type { Screen } from '../App'
import { backGuard } from './backGuard'

const SAVED = 'matematik-t1:screen'

/** Skrin di atas skrin ini; null untuk skrin utama. */
export function parentOf(s: Screen): Screen | null {
  switch (s.name) {
    case 'home':
      return null
    case 'profiles':
      return { name: 'home' }
    case 'category':
      return { name: 'profiles' }
    case 'topics':
    case 'review':
    case 'review-result':
    case 'reading-levels':
    case 'science-units':
    case 'jawi-units':
    case 'writing-units':
    case 'subject-units':
      return { name: 'category' }
    case 'quiz':
    case 'result':
      return { name: 'topics' }
    case 'reading-learn':
    case 'reading-quiz':
    case 'reading-result':
      return { name: 'reading-levels' }
    case 'science-learn':
    case 'science-quiz':
    case 'science-result':
      return { name: 'science-units' }
    case 'jawi-learn':
    case 'jawi-quiz':
    case 'jawi-result':
      return { name: 'jawi-units' }
    case 'writing-learn':
    case 'writing-quiz':
    case 'writing-result':
      return { name: 'writing-units' }
    case 'subject-learn':
    case 'subject-quiz':
    case 'subject-result':
      return { name: 'subject-units', moduleId: s.moduleId }
  }
}

function depthOf(s: Screen): number {
  const parent = parentOf(s)
  return parent ? depthOf(parent) + 1 : 0
}

/** Kuiz & keputusan tidak boleh disambung selepas muat semula — kembali ke senarai unit. */
function resumable(s: Screen): Screen {
  return /quiz|result|^review$/.test(s.name) ? (parentOf(s) ?? s) : s
}

/** Skrin untuk dibuka selepas halaman dimuat semula dalam tab yang sama. */
export function restoreScreen(hasPlayer: boolean): Screen {
  try {
    const raw = sessionStorage.getItem(SAVED)
    const s = raw ? (JSON.parse(raw) as Screen) : null
    // parentOf memberi undefined bagi nama skrin yang tidak dikenali (versi lama).
    if (s && parentOf(s) !== undefined && (hasPlayer || depthOf(s) < 2)) return s
  } catch {
    // Storan dihalang atau data lama — mula dari skrin utama.
  }
  return { name: 'home' }
}

const historyDepth = (): number => (history.state as { depth?: number } | null)?.depth ?? 0

export function useScreenHistory(screen: Screen, setScreen: (s: Screen) => void) {
  const screenRef = useRef(screen)
  screenRef.current = screen
  /** Kedalaman yang dituju oleh history.go() kita sendiri (berlaku tak segerak). */
  const pending = useRef<number | null>(null)
  const timer = useRef<number | undefined>(undefined)

  function pushUpTo(depth: number) {
    for (let d = historyDepth() + 1; d <= depth; d++) history.pushState({ depth: d }, '')
  }

  function goTo(depth: number) {
    pending.current = depth
    history.go(depth - historyDepth())
    // Jika pelayar tidak bergerak langsung (tiada catatan lagi), jangan tersangkut.
    timer.current = window.setTimeout(settle, 1000)
  }

  /** Samakan sejarah pelayar dengan skrin semasa. */
  function sync() {
    if (pending.current !== null) return // settle() akan memanggil semula
    const target = depthOf(screenRef.current)
    if (target > historyDepth()) pushUpTo(target)
    else if (target < historyDepth()) goTo(target)
  }

  /** go() kita sudah selesai: betulkan label catatan jika tersasar, kemudian selaraskan. */
  function settle() {
    if (pending.current === null) return
    window.clearTimeout(timer.current)
    if (historyDepth() !== pending.current) history.replaceState({ depth: pending.current }, '')
    pending.current = null
    sync()
  }

  useEffect(() => {
    try {
      sessionStorage.setItem(SAVED, JSON.stringify(resumable(screen)))
    } catch {
      // Tidak kritikal.
    }
    sync()
  }, [screen])

  useEffect(() => {
    history.scrollRestoration = 'manual'
    const onPop = () => {
      if (pending.current !== null) {
        settle()
        return
      }
      const to = historyDepth()
      const from = depthOf(screenRef.current)
      if (to >= from) {
        // Butang "Maju" — skrin itu sudah tiada.
        sync()
        return
      }
      const guard = backGuard()
      if (guard) {
        // Kekal di skrin ini; kuiz menentukan sama ada perlu bertanya dahulu.
        pushUpTo(from)
        guard()
        return
      }
      let next = screenRef.current
      for (let d = from; d > to; d--) next = parentOf(next) ?? next
      setScreen(next)
    }
    window.addEventListener('popstate', onPop)
    return () => {
      window.removeEventListener('popstate', onPop)
      window.clearTimeout(timer.current)
    }
  }, [setScreen])
}
