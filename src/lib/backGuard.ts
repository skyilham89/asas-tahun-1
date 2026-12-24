import { useEffect, useRef } from 'react'

let current: (() => void) | null = null

/**
 * Semasa komponen ini dipapar, butang Kembali peranti/pelayar memanggil `fn`
 * (cth dialog "Berhenti main?") dan bukannya terus keluar daripada skrin.
 */
export function useBackGuard(fn: () => void) {
  const latest = useRef(fn)
  latest.current = fn
  useEffect(() => {
    const guard = () => latest.current()
    current = guard
    return () => {
      if (current === guard) current = null
    }
  }, [])
}

export function backGuard(): (() => void) | null {
  return current
}
