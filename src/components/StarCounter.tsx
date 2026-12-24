import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion } from '../lib/motion'

const FLIGHT_MS = 650

/**
 * Bintang yang dikumpul dalam pusingan ini. Setiap jawapan betul menerbangkan
 * satu bintang dari jawapan ke kaunter, supaya murid nampak ganjarannya.
 */
export function StarCounter({ count }: { count: number }) {
  const [shown, setShown] = useState(count)
  const chipRef = useRef<HTMLDivElement>(null)
  const starRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (count === shown) return
    const chip = chipRef.current
    const star = starRef.current
    const from = (document.querySelector('.animate-correct') ?? document.querySelector('.quiz-card'))?.getBoundingClientRect()
    if (!chip || !star || !from || prefersReducedMotion() || !star.animate) {
      setShown(count)
      return
    }
    const to = chip.getBoundingClientRect()
    const x0 = from.left + from.width / 2 - 20
    const y0 = from.top + from.height / 2 - 20
    const x1 = to.left + to.width / 2 - 20
    const y1 = to.top + to.height / 2 - 20
    const fly = star.animate(
      [
        { transform: `translate(${x0}px, ${y0}px) scale(0.4)`, opacity: 0 },
        { transform: `translate(${x0}px, ${y0 - 30}px) scale(1.4)`, opacity: 1, offset: 0.35 },
        { transform: `translate(${x1}px, ${y1}px) scale(0.6)`, opacity: 1 },
      ],
      { duration: FLIGHT_MS, easing: 'cubic-bezier(0.45, 0, 0.35, 1)' },
    )
    // Pemasa, bukan `onfinish`: isyarat itu boleh lewat pada peranti perlahan.
    const landed = setTimeout(() => {
      setShown(count)
      chip.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(0.95)' }, { transform: 'scale(1)' }], {
        duration: 350,
        easing: 'ease-out',
      })
    }, FLIGHT_MS)
    return () => {
      clearTimeout(landed)
      fly.cancel()
    }
  }, [count])

  return (
    <>
      <div
        ref={chipRef}
        role="img"
        aria-label={`${count} bintang`}
        className="duo-chip shrink-0 !gap-1 !px-2.5 text-lg text-[color:var(--color-duo-orange)]"
      >
        <span aria-hidden>⭐</span>
        {shown}
      </div>
      <span ref={starRef} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[60] w-10 text-center text-4xl leading-10 opacity-0">
        ⭐
      </span>
    </>
  )
}
